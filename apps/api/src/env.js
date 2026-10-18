// Load .env files into process.env (Node >= 20.12 built-in, no dependency).
// Order: apps/api/.env, then the repo-root .env (the README's `cp .env.example .env`).
// Real environment variables always win; the first file to set a key wins.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = process.env.ENV_FILE
  ? [process.env.ENV_FILE]
  : [path.join(apiRoot, '.env'), path.join(apiRoot, '..', '..', '.env')];

if (typeof process.loadEnvFile === 'function') {
  for (const file of candidates) {
    if (fs.existsSync(file)) process.loadEnvFile(file);
  }
}
