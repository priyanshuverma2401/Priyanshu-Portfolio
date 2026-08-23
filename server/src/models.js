import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const postSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    body: { type: String, default: '' },
    category: { type: String, enum: ['writeups', 'learn'], default: 'writeups', index: true },
    topic: { type: String, default: 'Engineering', trim: true },
    readTime: { type: String, default: '10 min' },
    date: { type: Date, default: Date.now },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    impact: { type: String, required: true, trim: true },
    stack: { type: [String], default: [] },
    metric: { type: String, default: '' },
    featured: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const statSchema = new Schema(
  {
    value: { type: String, required: true },
    suffix: { type: String, default: '' },
    label: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/** Metadata for a PDF whose bytes live in GridFS. */
const fileSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Documents', trim: true },
    filename: { type: String, required: true },
    contentType: { type: String, default: 'application/pdf' },
    size: { type: Number, required: true },
    gridFsId: { type: Schema.Types.ObjectId, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Post = model('Post', postSchema);
export const Project = model('Project', projectSchema);
export const Stat = model('Stat', statSchema);
export const FileDoc = model('FileDoc', fileSchema);

/**
 * A call request submitted from /contact.
 * `honeypot` is never persisted — it is checked and discarded at the route.
 * `email` is copied from the verified Supabase token, never from the body.
 */
const contactSchema = new Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'archived'],
      default: 'new',
      index: true,
    },
    // Set when Supabase confirmed a one-time code sent to this address.
    // Rows created before the gate existed stay false rather than lying.
    emailVerified: { type: Boolean, default: false },
    supabaseUserId: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Contact = model('Contact', contactSchema);

/**
 * An image embedded in a post body. Rows exist only for Cloudinary-hosted
 * assets; GridFS images are tracked by the bucket itself.
 */
const postImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, index: true },
    bytes: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const PostImage = model('PostImage', postImageSchema);
