/**
 * Email verification for public contact submissions.
 *
 * The flow: the browser asks Supabase to mail a one-time code, exchanges
 * that code for an access token, and sends the token here. This module turns
 * the token back into a confirmed email address.
 *
 * We ask Supabase who the token belongs to instead of verifying the JWT
 * signature locally. One extra HTTP call per submission is irrelevant at this
 * volume, and it keeps us out of the business of tracking Supabase's signing
 * keys — which rotate, and moved from shared-secret to asymmetric. It also
 * means a revoked session stops working immediately.
 *
 * Unset credentials leave the gate open, the same way images.js falls back to
 * GridFS: the API still runs locally with no extra setup. Boot logs which
 * mode is live so an unconfigured production deploy is obvious.
 */
/**
 * The dashboard's Data API page hands out this URL with /rest/v1 already
 * appended. Auth lives under /auth/v1, so trim it here rather than 404 on
 * every request — the same paste happens again on every deploy target.
 */
function baseUrl(value) {
  let url = String(value || '').trim();
  while (url.endsWith('/')) url = url.slice(0, -1);
  if (url.endsWith('/rest/v1')) url = url.slice(0, -'/rest/v1'.length);
  return url;
}

const SUPABASE_URL = baseUrl(process.env.SUPABASE_URL);
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || '').trim();

export const usingSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Resolve an access token to its owner.
 * Returns `{ email, id }`, or null when the token is missing/expired/forged.
 */
async function resolveUser(token) {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return null;

  const user = await response.json();
  if (!user?.email) return null;

  return { email: String(user.email).trim().toLowerCase(), id: String(user.id || '') };
}

/**
 * Gate for the public contact route.
 *
 * On success `req.verified` holds the address Supabase confirmed. Routes must
 * read the email from there rather than from the request body — a body field
 * can name anyone, which would make "verified" meaningless.
 */
export async function requireVerifiedEmail(req, res, next) {
  if (!usingSupabase) {
    req.verified = null; // development: unconfigured means unenforced
    return next();
  }

  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Please verify your email address first.' });
  }

  let user;
  try {
    user = await resolveUser(token);
  } catch {
    // Supabase unreachable or slow. Not the visitor's fault, and not a 401 —
    // retrying is the right advice, re-verifying is not.
    return res
      .status(503)
      .json({ error: 'Could not confirm your verification just now. Please try again.' });
  }

  if (!user) {
    return res
      .status(401)
      .json({ error: 'That verification has expired. Request a new code.' });
  }

  req.verified = user;
  next();
}

export const verificationMode = usingSupabase
  ? 'Supabase email OTP'
  : 'OPEN — set SUPABASE_URL and SUPABASE_ANON_KEY to require verification';
