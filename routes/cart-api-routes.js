"use strict";

const db = require("../models");

module.exports = function (app) {
  // Add one copy of a book to the cart.
  app.post("/api/cart", async (req, res) => {
    const book = await db.Book.findByPk(Number(req.body.bookId) || 0);
    if (!book) return res.status(404).json({ error: "This book does not exist" });
    const cart = await db.sequelize.transaction(async (transaction) => {
      const row = await db.Cart.create({ price: book.price }, { transaction });
      await row.addBook(book, { transaction });
      return row;
    });
    res.json({ ...cart.get({ plain: true }), book, cartCount: await db.Cart.count() });
  });

  app.get("/api/cart", async (req, res) => {
    const cart = await db.Cart.findAll({ include: [db.Book] });
    res.json({ cart, cartCount: cart.length });
  });

  // Empty the cart.
  app.delete("/api/cart/delete", async (req, res) => {
    await db.Cart.destroy({ where: {} });
    res.json({ cartCount: 0 });
  });

  // Take one copy of a book out of the cart.
  app.delete("/api/cart/book/:bookId", async (req, res) => {
    const row = await db.Cart.findOne({ include: [{ model: db.Book, where: { id: Number(req.params.bookId) || 0 } }], order: [["id", "DESC"]] });
    if (row) await row.destroy();
    res.json({ cartCount: await db.Cart.count() });
  });
};
