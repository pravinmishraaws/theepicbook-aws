"use strict";

const os = require("os");
const { serverName } = require("../config/config");
const label = { name: serverName || os.hostname().split(".")[0], zone: "" };

/* On EC2, ask the instance metadata service (IMDSv2) for the private name and the Availability Zone. Anywhere else this ends after one second. */
async function find() {
  const ask = (path, options) => fetch(`http://169.254.169.254/latest/${path}`, { ...options, signal: AbortSignal.timeout(1000) });
  try {
    const t = await ask("api/token", { method: "PUT", headers: { "X-aws-ec2-metadata-token-ttl-seconds": "60" } });
    if (!t.ok) return;
    const headers = { "X-aws-ec2-metadata-token": await t.text() };
    const read = async (path) => {
      const r = await ask(`meta-data/${path}`, { headers });
      return r.ok ? (await r.text()).trim() : "";
    };
    if (!serverName) label.name = (await read("local-hostname")).split(".")[0] || label.name;
    label.zone = await read("placement/availability-zone");
  } catch {
    // Not on EC2.
  }
}

module.exports = { label, find };
