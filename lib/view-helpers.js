"use strict";

const ratings = require("../data/ratings.json");
const { assetBaseUrl } = require("../config/config");

const slug = (t) => t.toLowerCase().replace(/[’']/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const money = (n) => "$" + Number(n).toFixed(2);
const asset = (path) => assetBaseUrl + "/assets/" + path;

/* A database row, ready for the pages. */
function show(book) {
  const b = book.get({ plain: true });
  const r = ratings[slug(b.title)];
  return {
    ...b,
    author: b.Author ? `${b.Author.firstName} ${b.Author.lastName}`.trim() : "",
    priceText: money(b.price),
    cover: asset(`img/covers/${slug(b.title)}.svg`),
    rating: r && { ...r, width: (r.stars / 5) * 100 },
  };
}

module.exports = { money, asset, show };
