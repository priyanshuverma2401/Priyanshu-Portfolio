import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { GridFSBucket, ObjectId } from 'mongodb';

import { Post, Project, Stat, FileDoc, Contact } from './models.js';
import { verifyCredentials, issueToken, requireAuth, authMode } from './auth.js';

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

let bucket;
const getBucket = () =>
  (bucket ??= new GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' }));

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
  wrap(async (req, res) => res.status(201).json(await Post.create(req.body)))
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
  })
);

app.delete(
  '/api/posts/:id',
  requireAuth,
  wrap(async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.status(204).end();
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

app.post(
  '/api/contacts',
  contactLimiter,
  wrap(async (req, res) => {
    const { email = '', phone = '', message = '', website } = req.body ?? {};

    // Honeypot: a real person never fills a hidden field. Accept and drop,
    // so the bot has no signal that it was caught.
    if (website) return res.status(201).json({ ok: true });

    const clean = String(email).trim().toLowerCase();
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
      userAgent: (req.get('user-agent') || '').slice(0, 300),
    });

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
    return res.status(413).json({ error: `File exceeds the ${MAX_UPLOAD_MB} MB limit.` });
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
});
