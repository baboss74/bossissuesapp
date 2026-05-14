// One-shot: read the downloaded service-account JSON, inject the email + key
// into .env.local without ever echoing the private key to stdout/chat.
import fs from "node:fs";
import path from "node:path";

const jsonPath = process.argv[2];
const envPath = process.argv[3];

if (!jsonPath || !envPath) {
  console.error("Usage: node setup-env.mjs <path/to/service-account.json> <path/to/.env.local>");
  process.exit(1);
}

const sa = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const email = sa.client_email;
const key = sa.private_key.replace(/\n/g, "\\n");

if (!email || !key) {
  console.error("JSON missing client_email or private_key");
  process.exit(1);
}

let env = fs.readFileSync(envPath, "utf8");
env = env.replace(/^GOOGLE_SERVICE_ACCOUNT_EMAIL=.*$/m, `GOOGLE_SERVICE_ACCOUNT_EMAIL=${email}`);
env = env.replace(/^GOOGLE_SERVICE_ACCOUNT_KEY=.*$/m, `GOOGLE_SERVICE_ACCOUNT_KEY="${key}"`);
fs.writeFileSync(envPath, env);

console.log(`Wrote ${email} + private_key (${sa.private_key.length} chars) to .env.local`);
console.log(`Project ID: ${sa.project_id}`);
