"use strict";

const db = require("../models");
const state = { ready: false, error: "not connected yet" };

/* Creates missing tables. When Auto Scaling starts several servers together, the lock lets one server work while the others wait. */
async function prepare() {
  await db.sequelize.transaction(async (transaction) => {
    const [[lock]] = await db.sequelize.query("SELECT GET_LOCK('epicbook_setup', 60) AS ok", { transaction });
    if (lock.ok !== 1) throw new Error("another server is still preparing the database");
    try {
      await db.sequelize.sync();
    } finally {
      await db.sequelize.query("DO RELEASE_LOCK('epicbook_setup')", { transaction });
    }
  });
}

/* Keeps trying, so the shop comes up by itself when the database starts later than the server. */
async function connect() {
  while (!state.ready) {
    try {
      await prepare();
      state.ready = true;
      state.error = null;
      console.log("Database connected");
    } catch (err) {
      const reason = (err.original && err.original.code) || err.message;
      if (reason !== state.error) console.error("Cannot use the database yet:", reason);
      state.error = reason;
      await new Promise((done) => setTimeout(done, 3000));
    }
  }
}

module.exports = { state, connect, prepare };
