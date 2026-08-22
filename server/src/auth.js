import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase();
const ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH || '';

if (!SECRET) {
  throw new Error('JWT_SECRET is required. Generate one with: openssl rand -hex 32');
}
if (!ADMIN_EMAIL || !ADMIN_HASH) {
  throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD_HASH are required. Run: npm run hash <password>');
}

export async function verifyCredentials(email = '', password = '') {
  const emailMatches = email.trim().toLowerCase() === ADMIN_EMAIL;
  // Always run bcrypt so a wrong email and a wrong password take the same
  // amount of time — no user enumeration through response timing.
  const passwordMatches = await bcrypt.compare(password, ADMIN_HASH);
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
