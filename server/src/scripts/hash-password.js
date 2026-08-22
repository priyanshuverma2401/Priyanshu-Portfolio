/**
 * Generate the bcrypt hash for ADMIN_PASSWORD_HASH.
 *
 *   npm run hash -- "your-strong-password"
 *
 * Paste the output into Render's environment variables. The plaintext
 * password is never stored anywhere.
 */
import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run hash -- "your-password"');
  process.exit(1);
}
if (password.length < 12) {
  console.error('Use at least 12 characters — this is the only door to your admin panel.');
  process.exit(1);
}

console.log('\nADMIN_PASSWORD_HASH=' + bcrypt.hashSync(password, 12) + '\n');
