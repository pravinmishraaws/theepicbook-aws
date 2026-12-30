"use strict";

/* Creates the database, the tables and the books with the SQL files in db/. Safe to run again: existing books are kept.
   Use it from any server that can reach the database. DB_ADMIN_USER and DB_ADMIN_PASSWORD are optional. */
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const config = require("../config/config").db;

(async () => {
  const sql = (file) => fs.readFileSync(path.join(__dirname, "..", "db", file), "utf8").replaceAll("`bookstore`", `\`${config.database}\``).replaceAll("USE bookstore;", `USE \`${config.database}\`;`);
  const c = await mysql.createConnection({
    host: config.host, port: config.port, multipleStatements: true, ...config.dialectOptions,
    user: process.env.DB_ADMIN_USER || config.username, password: process.env.DB_ADMIN_PASSWORD || config.password,
  });
  await c.query("SELECT GET_LOCK('epicbook_seed', 60)");
  await c.query(`CREATE DATABASE IF NOT EXISTS \`${config.database}\``);
  await c.query(sql("BuyTheBook_Schema.sql"));
  const [[{ n }]] = await c.query("SELECT COUNT(*) AS n FROM Book");
  if (n === 0) {
    await c.beginTransaction();
    await c.query(sql("author_seed.sql"));
    await c.query(sql("books_seed.sql"));
    await c.commit();
  }
  const [[{ total }]] = await c.query("SELECT COUNT(*) AS total FROM Book");
  console.log(n === 0 ? `Database ready with ${total} books` : `Nothing to do: the database already has ${total} books`);
  await c.end();
})().catch((err) => {
  console.error("Database setup failed:", err.code || err.message);
  process.exit(1);
});
