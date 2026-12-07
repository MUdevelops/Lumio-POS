const crypto = require("node:crypto");

const PIN_RE = /^\d{4,6}$/;

function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pin, salt, 32).toString("hex");
  return { hash, salt };
}

function verifyPin(pin, hash, salt) {
  const a = crypto.scryptSync(String(pin), salt, 32);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { PIN_RE, hashPin, verifyPin };
