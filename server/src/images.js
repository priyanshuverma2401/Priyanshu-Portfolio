/**
 * Image storage.
 *
 * Cloudinary when it is configured, GridFS otherwise. Keeping both means the
 * API runs with no extra credentials in development, and adding Cloudinary
 * later is an env change rather than a code change. Old GridFS URLs keep
 * resolving after the switch, so nothing breaks retroactively.
 */
import { v2 as cloudinary } from 'cloudinary';

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

export const usingCloudinary = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
);

// Namespaced so one Cloudinary account can host several projects safely.
export const CLOUDINARY_FOLDER =
  process.env.CLOUDINARY_FOLDER || 'priyanshu-portfolio/posts';

if (usingCloudinary) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Insert delivery transformations into a Cloudinary URL.
 *
 * `f_auto` picks AVIF/WebP per browser and `q_auto` picks a quality that
 * still looks clean — together they typically cut image weight by more than
 * half, which is the single biggest lever on Largest Contentful Paint.
 * `w_1600` caps the delivered width, since post bodies never exceed ~68ch.
 */
export function optimizedUrl(secureUrl) {
  const marker = '/image/upload/';
  const at = secureUrl.indexOf(marker);
  if (at === -1) return secureUrl;

  const head = secureUrl.slice(0, at + marker.length);
  const tail = secureUrl.slice(at + marker.length);
  return `${head}f_auto,q_auto,w_1600,c_limit/${tail}`;
}

/**
 * Recover the public id from a delivery URL so the asset can be deleted.
 * Handles the transformation segment and the version prefix, and strips the
 * file extension — Cloudinary's destroy() expects the id without one.
 */
export function publicIdFromUrl(url) {
  const marker = '/image/upload/';
  const at = url.indexOf(marker);
  if (at === -1) return null;

  let path = url.slice(at + marker.length);

  // Drop a leading transformation segment, e.g. "f_auto,q_auto,w_1600,c_limit/"
  const [first, ...rest] = path.split('/');
  if (rest.length && /^[a-z]{1,3}_[^/]+/.test(first)) path = rest.join('/');

  // Drop the version segment, e.g. "v1712345678/"
  path = path.replace(/^v\d+\//, '');

  return path.replace(/\.[a-z0-9]+$/i, '') || null;
}

/** Upload a buffer. Resolves to { url, publicId }. */
export async function uploadImage(buffer, filename) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: CLOUDINARY_FOLDER,
        resource_type: 'image',
        // Let Cloudinary pick the storage format; delivery format is chosen
        // per request by f_auto.
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) return reject(error || new Error('Upload failed.'));
        resolve({ url: optimizedUrl(result.secure_url), publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

/**
 * True when a public id sits inside this site's own folder.
 *
 * The account may be shared with other projects, so deletion is fenced to
 * CLOUDINARY_FOLDER. Anything outside it is refused even if a caller asks,
 * which makes it impossible for a bug or a bad row to reach someone else's
 * assets.
 */
export function isOwnedByThisSite(publicId) {
  if (!publicId) return false;
  const folder = CLOUDINARY_FOLDER.replace(/^\/+|\/+$/g, '');
  if (!folder) return false;
  return publicId === folder || publicId.startsWith(`${folder}/`);
}

/** Delete by public id. Never throws — cleanup must not break a request. */
export async function destroyImage(publicId) {
  if (!isOwnedByThisSite(publicId)) {
    console.warn(`Refusing to delete "${publicId}" — outside ${CLOUDINARY_FOLDER}.`);
    return false;
  }
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
    return true;
  } catch {
    return false;
  }
}
