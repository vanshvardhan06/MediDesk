const crypto = require("node:crypto");

function getKey() {
  const secret = process.env.AES_SECRET_KEY;
  if (!secret) throw new Error("AES_SECRET_KEY must be configured");
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

function encrypt(value) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
}

function decrypt(payload) {
  const [ivHex, encryptedHex, extra] = String(payload).split(":");
  if (!ivHex || !encryptedHex || extra !== undefined) throw new Error("Invalid encrypted payload");
  const iv = Buffer.from(ivHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");
  if (iv.length !== 16 || encrypted.length === 0 || encrypted.length % 16 !== 0) {
    throw new Error("Invalid encrypted payload");
  }
  const decipher = crypto.createDecipheriv("aes-256-cbc", getKey(), iv);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

module.exports = { encrypt, decrypt };
