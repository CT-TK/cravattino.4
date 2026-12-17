import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error("Usage: npm run hash-password -- \"your-long-password\"  (at least 12 characters)");
  process.exit(1);
}
const hash = bcrypt.hashSync(password, 12);
console.log("ADMIN_PASSWORD_HASH=" + Buffer.from(hash).toString("base64"));
console.log("SESSION_SECRET=" + crypto.randomBytes(48).toString("base64url"));
