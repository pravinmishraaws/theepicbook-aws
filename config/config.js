"use strict";

/* All settings come from the environment (or a .env file in this folder). Nothing secret is stored in the code. */
require("dotenv").config({ quiet: true });
const env = process.env;

const host = env.DB_HOST || "127.0.0.1";
// Amazon RDS for MySQL 8.4 accepts only encrypted connections by default, so they are switched on for an RDS address.
const tls = env.DB_SSL ? env.DB_SSL !== "false" : /\.rds\.amazonaws\.com(\.cn)?$/.test(host);
// A MySQL on this same server needs no encryption, because the password never leaves the server.
const local = ["127.0.0.1", "localhost", "::1"].includes(host);

module.exports = {
  port: Number(env.PORT) || 8080,
  assetBaseUrl: (env.ASSET_BASE_URL || "").replace(/\/+$/, ""),
  serverName: env.SERVER_NAME || "",
  db: {
    host,
    port: Number(env.DB_PORT) || 3306,
    username: env.DB_USER || "epicbook",
    password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "bookstore",
    dialect: "mysql",
    logging: false,
    dialectOptions: { connectTimeout: 5000, ...(tls ? { ssl: "Amazon RDS" } : { allowPublicKeyRetrieval: local }) },
    pool: { max: 5, acquire: 8000 },
  },
};
