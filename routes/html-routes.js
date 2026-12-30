"use strict";

const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const db = require("../models");
const { money, show } = require("../lib/view-helpers");

// Every page needs the categories and the number in the cart.
router.use(async (req, res, next) => {
  const [categories, cartCount] = await Promise.all([
    db.Book.findAll({ attributes: ["genre", [db.sequelize.fn("COUNT", db.sequelize.col("id")), "books"]], group: ["genre"], order: ["genre"], raw: true }),
    db.Cart.count(),
  ]);
  Object.assign(res.locals, { categories: categories.map((c) => ({ ...c, one: Number(c.books) === 1 })), cartCount });
  next();
});

const findBooks = async (options) => (await db.Book.findAll({ include: [db.Author], order: [["id", "ASC"]], ...options })).map(show);

/* The cart has one row for each copy, as before. The page shows one line for each book. */
async function readCart(options) {
  const rows = await db.Cart.findAll({ include: [{ model: db.Book, include: [db.Author] }], order: [["id", "ASC"]], ...options });
  const lines = new Map();
  let cents = 0;
  for (const row of rows) {
    const price = Math.round(Number(row.price) * 100);
    cents += price;
    for (const book of row.Books) {
      const line = lines.get(book.id) || { book: show(book), count: 0, cents: 0 };
      line.count += 1;
      line.cents += price;
      lines.set(book.id, line);
    }
  }
  return { rows, items: [...lines.values()].map((l) => ({ ...l, total: money(l.cents / 100) })), count: rows.length, subTotal: cents / 100, totalText: money(cents / 100) };
}

router.get("/", async (req, res) => {
  const books = await findBooks({ order: [["pubYear", "DESC"], ["id", "ASC"]], limit: 9 });
  const stand = await findBooks({ where: { title: ["Small Orbits", "The Tide Accountant", "A Kite for Tuesday", "Moss & Machine"] } });
  const pick = books.find((b) => b.title === "Moss & Machine") || books[0];
  const order = ["Small Orbits", "The Tide Accountant", "A Kite for Tuesday", "Moss & Machine"];
  stand.sort((a, b) => order.indexOf(a.title) - order.indexOf(b.title));
  res.render("index", { title: "The EpicBook", shop: true, books: books.filter((b) => b !== pick).slice(0, 8), stand, pick });
});

async function category(req, res) {
  const genre = String((req.body && req.body.genre) || req.params.categoryName);
  const books = await findBooks({ where: { genre } });
  res.status(books.length ? 200 : 404).render("category", { title: genre, heading: genre, books, current: genre, empty: "There are no books in this category yet." });
}
router.get("/category/:categoryName", category);
router.post("/category/:categoryName", category);

router.get("/search", async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 80);
  const like = { [Op.like]: `%${q.replace(/[\\%_]/g, "\\$&")}%` };
  const books = q ? await findBooks({ where: { [Op.or]: [{ title: like }, { "$Author.firstName$": like }, { "$Author.lastName$": like }] } }) : [];
  res.render("category", { title: "Search", heading: q ? `Books for “${q}”` : "Search", q, books, empty: "We found no book or author with this name. Check the spelling, or choose a category." });
});

router.get("/gallery", async (req, res) => res.render("gallery", { title: "Gallery", gallery: true, books: await findBooks() }));

router.get("/book/:id", async (req, res, next) => {
  const [book] = await findBooks({ where: { id: Number(req.params.id) || 0 } });
  if (!book) return next();
  const more = await findBooks({ where: { genre: book.genre, id: { [Op.ne]: book.id } }, limit: 4 });
  res.render("book", { title: book.title, book, more, few: book.inventory < 6 });
});

router.get("/cart", async (req, res) => res.render("cart", { title: "Your cart", cart: await readCart() }));

router.get("/checkout", async (req, res) => {
  const cart = await readCart();
  if (!cart.count) return res.redirect("/cart");
  res.render("checkout", { title: "Checkout", cart, form: { addressLine1: "1 Example Street", city: "Sample Town", state: "Demo State", zipCode: "00000" } });
});

// A demo order: it saves the order and empties the cart. Nothing is paid.
router.post("/checkout", async (req, res) => {
  const body = req.body || {};
  const form = Object.fromEntries(["addressLine1", "addressLine2", "city", "state", "zipCode"].map((k) => [k, String(body[k] || "").trim().slice(0, 100)]));
  if (!form.addressLine1 || !form.city || !form.state || !form.zipCode) {
    return res.status(400).render("checkout", { title: "Checkout", cart: await readCart(), form, error: "Please fill in the street, city, state and postcode." });
  }
  const order = await db.sequelize.transaction(async (transaction) => {
    // The lock stops two servers from ordering the same cart twice.
    const cart = await db.Cart.findAll({ transaction, lock: transaction.LOCK.UPDATE });
    if (!cart.length) return null;
    const subTotal = cart.reduce((sum, row) => sum + Math.round(Number(row.price) * 100), 0) / 100;
    const saved = await db.Checkout.create({ ...form, subTotal }, { transaction });
    await db.Cart.destroy({ where: { id: cart.map((row) => row.id) }, transaction });
    return saved;
  });
  res.redirect(303, order ? `/order/${order.id}` : "/cart");
});

router.get("/order/:id", async (req, res, next) => {
  const order = await db.Checkout.findByPk(Number(req.params.id) || 0);
  if (!order) return next();
  res.render("order", { title: "Your order is placed", number: order.id, total: money(order.subTotal) });
});

module.exports = router;
