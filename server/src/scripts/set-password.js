/**
 * Set the admin password in server/.env.
 *
 *   npm run set-password -- "your-password"
 *
 * Writes ADMIN_PASSWORD in plain text and removes any stale
 * ADMIN_PASSWORD_HASH, which would otherwise take priority and keep the old
 * password working. If `npm run dev` is running it restarts automatically;
 * with `npm start` you must restart it yourself.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const password = process.argv[2];

if (!password) {
  console.error('\nUsage: npm run set-password -- "your-password"\n');
  process.exit(1);
}
if (password.length < 8) {
  console.error('\nUse at least 8 characters — this is the only door to your admin panel.\n');
  process.exit(1);
}

const envPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../.env');

if (!existsSync(envPath)) {
  console.error(`\nNo .env found at ${envPath}. Copy .env.example to .env first.\n`);
  process.exit(1);
}

const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);

let wrotePassword = false;
let droppedHash = false;

const updated = lines
  .filter((line) => {
    // A leftover hash would silently override the new password.
    if (line.startsWith('ADMIN_PASSWORD_HASH=')) {
      droppedHash = true;
      return false;
    }
    return true;
  })
  .map((line) => {
    if (!line.startsWith('ADMIN_PASSWORD=')) return line;
    wrotePassword = true;
    return `ADMIN_PASSWORD=${password}`;
  });

if (!wrotePassword) updated.push(`ADMIN_PASSWORD=${password}`);

writeFileSync(envPath, updated.join('\n'), 'utf8');

const email = lines.find((l) => l.startsWith('ADMIN_EMAIL='))?.slice(12) || '(ADMIN_EMAIL not set)';

console.log(`
Password saved to server/.env${droppedHash ? '  (removed the old ADMIN_PASSWORD_HASH)' : ''}

  Sign in at /admin with:
    email     ${email}
    password  the one you just set

  The API reads this once at startup:
    npm run dev   → restarts by itself
    npm start     → stop it and start it again
`);
