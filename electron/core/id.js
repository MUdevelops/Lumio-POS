const crypto = require("node:crypto");

/** UUIDv7: time-ordered ids (good index locality, safe for future cloud sync). */
function uuidv7() {
  const t = Date.now();
  const b = crypto.randomBytes(16);
  b[0] = Math.floor(t / 2 ** 40) & 255;
  b[1] = Math.floor(t / 2 ** 32) & 255;
  b[2] = (t >>> 24) & 255;
  b[3] = (t >>> 16) & 255;
  b[4] = (t >>> 8) & 255;
  b[5] = t & 255;
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = b.toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
module.exports = { uuidv7 };
