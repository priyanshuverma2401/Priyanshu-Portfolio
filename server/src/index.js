import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { GridFSBucket, ObjectId } from 'mongodb';

import { Post, Project, Stat, FileDoc, Contact, PostImage } from './models.js';
import {
  usingCloudinary,
  uploadImage,
  destroyImage,
  publicIdFromUrl,
} from './images.js';
import { verifyCredentials, issueToken, requireAuth, authMode } from './auth.js';
import { requireVerifiedEmail, verificationMode } from './supabase.js';
import { notifyNewContact, mailMode } from './mailer.js';

const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'priyanshu_verma';
const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB || 15);

if (!MONGODB_URI) throw new Error('MONGODB_URI is required.');

const app = express();
app.disable('x-powered-by'); // do not advertise the stack
app.set('trust proxy', 1); // Render sits behind a proxy
app.use(express.json({ limit: '2mb' }));

/* ── CORS ──────────────────────────────────────────────────────── */
const allowed = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin / curl / server-side rendering send no Origin header.
      if (!origin) return callback(null, true);
      if (allowed.length === 0) return callback(null, true);
      callback(null, allowed.includes(origin.replace(/\/$/, '')));
    },
  })
);

/* ── Rate limiting ─────────────────────────────────────────────── */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
});

app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 200, legacyHeaders: false }));

/* ── Uploads (memory → GridFS) ─────────────────────────────────── */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are accepted.'));
    }
    cb(null, true);
  },
});

const MAX_IMAGE_MB = Number(process.env.MAX_IMAGE_MB || 5);
const IMAGE_GRACE_MINUTES = Number(process.env.IMAGE_GRACE_MINUTES ?? 30);

// SVG is deliberately excluded — it can carry script and would be served
// from our own origin.
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_MB * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      return cb(new Error('Use a PNG, JPEG, WebP, GIF or AVIF image.'));
    }
    cb(null, true);
  },
});

let bucket;
const getBucket = () =>
  (bucket ??= new GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' }));

let imageBucket;
const getImageBucket = () =>
  (imageBucket ??= new GridFSBucket(mongoose.connection.db, { bucketName: 'images' }));

/* Wrap async handlers so a rejection becomes a 500 instead of a hang. */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ═══════════════════════════ ROUTES ═══════════════════════════ */

app.get('/api/health', (_req, res) =>
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    database: mongoose.connection.db?.databaseName,
    uptime: Math.round(process.uptime()),
  })
);

/* ── Auth ──────────────────────────────────────────────────────── */
app.post(
  '/api/auth/login',
  loginLimiter,
  wrap(async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!(await verifyCredentials(email, password))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    res.json({ token: issueToken(email) });
  })
);

/* ── Posts ─────────────────────────────────────────────────────── */
app.get(
  '/api/posts',
  wrap(async (req, res) => {
    const query = {};
    if (req.query.category) query.category = req.query.category;

    // `all=1` exposes drafts and requires a valid token.
    const wantsAll = req.query.all === '1';
    if (wantsAll) {
      return requireAuth(req, res, async () => {
        res.json(await Post.find(query).sort({ date: -1 }).lean());
      });
    }

    query.published = { $ne: false };
    res.json(await Post.find(query).sort({ date: -1 }).lean());
  })
);

app.get(
  '/api/posts/:slug',
  wrap(async (req, res) => {
    const post = await Post.findOne({ slug: req.params.slug, published: { $ne: false } }).lean();
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    res.json(post);
  })
);

app.post(
  '/api/posts',
  requireAuth,
  wrap(async (req, res) => {
    res.status(201).json(await Post.create(req.body));
    pruneOrphanImages().catch(() => {});
  })
);

app.put(
  '/api/posts/:id',
  requireAuth,
  wrap(async (req, res) => {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!post) return res.status(404).json({ error: 'Post not found.' });
    res.json(post);
    pruneOrphanImages().catch(() => {}); // after responding; never blocks the save
  })
);

app.delete(
  '/api/posts/:id',
  requireAuth,
  wrap(async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.status(204).end();
    pruneOrphanImages().catch(() => {});
  })
);

/* ── Projects ──────────────────────────────────────────────────── */
app.get(
  '/api/projects',
  wrap(async (_req, res) =>
    res.json(await Project.find().sort({ order: 1, createdAt: 1 }).lean())
  )
);

app.post(
  '/api/projects',
  requireAuth,
  wrap(async (req, res) => res.status(201).json(await Project.create(req.body)))
);

app.put(
  '/api/projects/:id',
  requireAuth,
  wrap(async (req, res) => {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json(project);
  })
);

app.delete(
  '/api/projects/:id',
  requireAuth,
  wrap(async (req, res) => {
    await Project.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

/* ── Stats (replace-all) ───────────────────────────────────────── */
app.get(
  '/api/stats',
  wrap(async (_req, res) => res.json(await Stat.find().sort({ order: 1 }).lean()))
);

app.put(
  '/api/stats',
  requireAuth,
  wrap(async (req, res) => {
    const incoming = Array.isArray(req.body?.stats) ? req.body.stats : [];
    await Stat.deleteMany({});
    const saved = incoming.length ? await Stat.insertMany(incoming) : [];
    res.json(saved);
  })
);

/* ── Files ─────────────────────────────────────────────────────── */
app.get(
  '/api/files',
  wrap(async (_req, res) =>
    res.json(await FileDoc.find().sort({ uploadedAt: -1 }).select('-gridFsId').lean())
  )
);

app.post(
  '/api/files',
  requireAuth,
  upload.single('file'),
  wrap(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'A PDF file is required.' });

    const stream = getBucket().openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
    });
    stream.end(req.file.buffer);

    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    const doc = await FileDoc.create({
      title: req.body.title || req.file.originalname,
      description: req.body.description || '',
      category: req.body.category || 'Documents',
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      size: req.file.size,
      gridFsId: stream.id,
    });

    res.status(201).json(doc);
  })
);

app.get(
  '/api/files/:id/download',
  wrap(async (req, res) => {
    const doc = await FileDoc.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'File not found.' });

    const disposition = req.query.download ? 'attachment' : 'inline';
    res.set({
      'Content-Type': doc.contentType,
      'Content-Length': doc.size,
      'Content-Disposition': `${disposition}; filename="${encodeURIComponent(doc.filename)}"`,
      'Cache-Control': 'public, max-age=3600',
    });

    getBucket()
      .openDownloadStream(new ObjectId(doc.gridFsId))
      .on('error', () => res.status(500).end())
      .pipe(res);
  })
);

app.delete(
  '/api/files/:id',
  requireAuth,
  wrap(async (req, res) => {
    const doc = await FileDoc.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'File not found.' });

    // Remove the bytes first; a stale metadata row is easier to fix than an orphaned blob.
    await getBucket().delete(new ObjectId(doc.gridFsId)).catch(() => {});
    await doc.deleteOne();
    res.status(204).end();
  })
);

/**
 * Delete images in GridFS that no published or draft post still references.
 *
 * Editing a post can drop an image just as easily as deleting the post can,
 * so rather than tracking ownership we re-derive the referenced set from the
 * post bodies. Cheap at this scale and impossible to get out of sync.
 */
async function pruneOrphanImages() {
  // An image is uploaded before the post that references it is saved, so a
  // freshly uploaded file may belong to a draft still open in the editor.
  // Never touch anything inside the grace window.
  const cutoff = new Date(Date.now() - IMAGE_GRACE_MINUTES * 60_000);

  const posts = await Post.find({}, { body: 1 }).lean();
  const referenced = new Set();

  for (const post of posts) {
    const body = String(post.body || '');

    // GridFS: /api/images/<objectId>
    for (const [, id] of body.matchAll(/\/api\/images\/([a-f0-9]{24})/g)) {
      referenced.add(id);
    }

    // Cloudinary: any res.cloudinary.com delivery URL in the body
    for (const [url] of body.matchAll(/https:\/\/res\.cloudinary\.com\/[^"'\s)]+/g)) {
      const id = publicIdFromUrl(url);
      if (id) referenced.add(id);
    }
  }

  let removed = 0;

  // GridFS assets are referenced by their ObjectId.
  const stored = await mongoose.connection.db
    .collection('images.files')
    .find({ uploadDate: { $lt: cutoff } }, { projection: { _id: 1 } })
    .toArray();

  for (const file of stored) {
    if (referenced.has(file._id.toString())) continue;
    await getImageBucket().delete(file._id).catch(() => {});
    removed += 1;
  }

  // Cloudinary assets are referenced by public id, recovered from the URL.
  const hosted = await PostImage.find({ uploadedAt: { $lt: cutoff } }).lean();
  for (const image of hosted) {
    if (referenced.has(image.publicId)) continue;
    await destroyImage(image.publicId);
    await PostImage.deleteOne({ _id: image._id });
    removed += 1;
  }

  return removed;
}

/* ── Inline images for post bodies ─────────────────────────────── */

app.post(
  '/api/images',
  requireAuth,
  imageUpload.single('image'),
  wrap(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'An image file is required.' });

    if (usingCloudinary) {
      const { url, publicId } = await uploadImage(req.file.buffer, req.file.originalname);
      await PostImage.create({ url, publicId, bytes: req.file.size });
      return res.status(201).json({ url, storage: 'cloudinary' });
    }

    // Fallback: keep the bytes in GridFS.
    const stream = getImageBucket().openUploadStream(req.file.originalname, {
      contentType: req.file.mimetype,
    });
    stream.end(req.file.buffer);

    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    // Absolute URL: post bodies render on a different origin to this API.
    const origin = `${req.protocol}://${req.get('host')}`;
    res.status(201).json({ url: `${origin}/api/images/${stream.id}`, storage: 'gridfs' });
  })
);

app.get(
  '/api/images/:id',
  wrap(async (req, res) => {
    let id;
    try {
      id = new ObjectId(req.params.id);
    } catch {
      return res.status(404).json({ error: 'Image not found.' });
    }

    const [file] = await getImageBucket().find({ _id: id }).limit(1).toArray();
    if (!file) return res.status(404).json({ error: 'Image not found.' });

    res.set({
      'Content-Type': file.contentType || 'application/octet-stream',
      'Content-Length': file.length,
      // Content is immutable per id, so cache it hard.
      'Cache-Control': 'public, max-age=31536000, immutable',
    });

    getImageBucket()
      .openDownloadStream(id)
      .on('error', () => res.status(500).end())
      .pipe(res);
  })
);

app.post(
  '/api/images/prune',
  requireAuth,
  wrap(async (_req, res) => res.json({ removed: await pruneOrphanImages() }))
);

/* ── Contacts (call requests from /contact) ────────────────────── */

/* Public submissions get their own tighter budget than the general API. */
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later, or email me directly.' },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * Honeypot: a real person never fills a hidden field. Accept and drop, so the
 * bot has no signal that it was caught. This sits ahead of verification so a
 * caught bot still sees the same 201 it always did, and so we never spend a
 * Supabase round-trip confirming one.
 */
const dropHoneypot = (req, res, next) =>
  req.body?.website ? res.status(201).json({ ok: true }) : next();

app.post(
  '/api/contacts',
  contactLimiter,
  dropHoneypot,
  requireVerifiedEmail,
  wrap(async (req, res) => {
    const { email = '', phone = '', message = '' } = req.body ?? {};

    // The verified token decides who is writing. Trusting the body field
    // instead would let someone confirm their own inbox and then submit
    // under anyone's address, which is the whole thing the gate prevents.
    // It falls back to the body only when Supabase is unconfigured — local
    // development, where requireVerifiedEmail waves everything through.
    const clean = req.verified?.email ?? String(email).trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (String(message).length > 5000) {
      return res.status(400).json({ error: 'Message is too long (5000 characters max).' });
    }

    await Contact.create({
      email: clean,
      phone: String(phone).trim().slice(0, 40),
      message: String(message).trim(),
      emailVerified: Boolean(req.verified),
      supabaseUserId: req.verified?.id || '',
      userAgent: (req.get('user-agent') || '').slice(0, 300),
    });

    // Deliberately not awaited: the request is already saved, so a Resend
    // outage must not turn a captured lead into a 500 for the visitor.
    notifyNewContact({
      email: clean,
      phone: String(phone).trim().slice(0, 40),
      message: String(message).trim(),
      verified: Boolean(req.verified),
    }).catch((err) => console.error('[mailer] notification failed:', err.message));

    res.status(201).json({ ok: true });
  })
);

app.get(
  '/api/contacts',
  requireAuth,
  wrap(async (_req, res) => res.json(await Contact.find().sort({ createdAt: -1 }).lean()))
);

app.put(
  '/api/contacts/:id',
  requireAuth,
  wrap(async (req, res) => {
    const doc = await Contact.findByIdAndUpdate(
      req.params.id,
      { status: req.body?.status },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Request not found.' });
    res.json(doc);
  })
);

app.delete(
  '/api/contacts/:id',
  requireAuth,
  wrap(async (req, res) => {
    await Contact.findByIdAndDelete(req.params.id);
    res.status(204).end();
  })
);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

/* ── Errors ────────────────────────────────────────────────────── */
app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    const limit = err.field === 'image' ? MAX_IMAGE_MB : MAX_UPLOAD_MB;
    return res.status(413).json({ error: `File exceeds the ${limit} MB limit.` });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'That slug is already taken.' });
  }
  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: err?.message || 'Something went wrong.' });
});

/* ── Boot ──────────────────────────────────────────────────────── */
// dbName wins over whatever database is in the URI, so every collection
// (posts, projects, stats, files, contacts) lives in one predictable place.
await mongoose.connect(MONGODB_URI, { dbName: DB_NAME });
console.log(`MongoDB connected → database "${mongoose.connection.db.databaseName}"`);

app.listen(PORT, () => {
  console.log(`API listening on :${PORT}`);
  console.log(`Admin login: ${process.env.ADMIN_EMAIL} — via ${authMode}`);
  console.log(`Post images: ${usingCloudinary ? 'Cloudinary CDN' : 'MongoDB GridFS (set CLOUDINARY_* to switch)'}`);
  console.log(`Contact gate: ${verificationMode}`);
  console.log(`Notifications: ${mailMode}`);
});
