"use strict";

const express = require("express");
const { engine } = require("express-handlebars");
const config = require("./config/config");
const database = require("./lib/database");
const server = require("./lib/server-label");
const { asset } = require("./lib/view-helpers");
const db = require("./models");

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Served-By", server.label.name);
  res.locals.server = server.label;
  next();
});

// /health: is this server running? The load balancer asks this. A database problem must not make Auto Scaling replace healthy servers.
app.get("/health", (req, res) => res.json({ status: "ok", server: server.label.name, zone: server.label.zone }));
// /health/ready: can this server reach the database too? For people who are looking for a fault.
app.get("/health/ready", async (req, res) => {
  try {
    if (!database.state.ready) throw new Error(database.state.error);
    await db.sequelize.query("SELECT 1");
    res.json({ status: "ok", database: "ok", server: server.label.name });
  } catch (err) {
    res.status(503).json({ status: "error", database: (err.original && err.original.code) || err.message, server: server.label.name });
  }
});

// Design files and covers. With ASSET_BASE_URL the pages load them from S3 or CloudFront instead.
app.use(express.static("public", { maxAge: "1h" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.engine("handlebars", engine({ defaultLayout: "main", helpers: { asset, same: (a, b) => a === b } }));
app.set("view engine", "handlebars");
app.set("views", "./views");

// Without a database, say so clearly instead of hanging.
app.use((req, res, next) => (database.state.ready ? next() : next(Object.assign(new Error("no database"), { noDatabase: true }))));

require("./routes/cart-api-routes")(app);
app.use("/", require("./routes/html-routes"));

app.use((req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "Not found" });
  res.status(404).render("message", { title: "Page not found", text: "We could not find this page. The book may have moved to another shelf.", home: true });
});
app.use((err, req, res, next) => {
  const noDatabase = err.noDatabase || /^Sequelize(Connection|HostNot|AccessDenied)/.test(err.name);
  if (!err.noDatabase) console.error(err);
  const status = noDatabase ? 503 : err.status || 500;
  if (req.path.startsWith("/api/")) return res.status(status).json({ error: noDatabase ? "The database is not available" : "Something went wrong" });
  res.status(status).render("message", noDatabase
    ? { title: "The shop cannot reach its database", text: "The web server is running, but the database does not answer. Please try again in a moment." }
    : { title: "Something went wrong", text: "This page did not load. Please try again.", home: true });
});

const http = app.listen(config.port, (err) => {
  if (err) {
    console.error(err.message);
    process.exit(1);
  }
  console.log("App listening on PORT " + config.port);
});
server.find();
database.connect();

// Finish open requests before stopping, so a load balancer can drain this server.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    http.close(() => process.exit(0));
    http.closeIdleConnections();
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
