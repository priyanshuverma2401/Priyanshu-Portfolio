import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

/**
 * Admin credentials come straight from the environment.
 *
 * ADMIN_PASSWORD      — the password in plain text (simple, what most setups use)
 * ADMIN_PASSWORD_HASH — optional bcrypt hash; if set it wins over ADMIN_PASSWORD
 *
 * The hash is only worth using if someone might read the env file without
 * being able to act on it. Since that same file also holds MONGODB_URI and
 * JWT_SECRET, plain text costs little in practice — keep the file out of git
 * and treat it as a secret either way.
 */

const SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_HASH = (process.env.ADMIN_PASSWORD_HASH || '').trim();

if (!SECRET) {
  throw new Error('JWT_SECRET is required. Generate one with: openssl rand -hex 32');
}
if (!ADMIN_EMAIL) {
  throw new Error('ADMIN_EMAIL is required.');
}
if (!ADMIN_PASSWORD && !ADMIN_HASH) {
  throw new Error('Set ADMIN_PASSWORD in server/.env (or ADMIN_PASSWORD_HASH for a bcrypt hash).');
}

/** Constant-time compare that does not leak length via early exit. */
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export async function verifyCredentials(email = '', password = '') {
  const emailMatches = safeEqual(String(email).trim().toLowerCase(), ADMIN_EMAIL);

  // Always evaluate the password, even when the email is wrong, so both
  // failures take a similar amount of time.
  const passwordMatches = ADMIN_HASH
    ? await bcrypt.compare(password, ADMIN_HASH)
    : safeEqual(password, ADMIN_PASSWORD);

  return emailMatches && passwordMatches;
}

export function issueToken(email) {
  return jwt.sign({ sub: email, role: 'admin' }, SECRET, { expiresIn: '12h' });
}

/** Gate for every mutating route. */
export function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!bearer) return res.status(401).json({ error: 'Authentication required.' });

  try {
    req.admin = jwt.verify(bearer, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Sign in again.' });
  }
}

/** Printed at boot so it is obvious which credential source is live. */
export const authMode = ADMIN_HASH ? 'ADMIN_PASSWORD_HASH (bcrypt)' : 'ADMIN_PASSWORD (plain text)';
