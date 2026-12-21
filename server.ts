import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import 'dotenv/config';

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_ADMIN_EMAIL = 'arzo@gmail.com';
const DATA_DIR = path.resolve(process.cwd(), '.aura-local-data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

// Ephemeral in-memory fallback signing secret when SESSION_SECRET env is not set
const SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface StoredData {
  orders: Array<Record<string, unknown>>;
  subscribers: Array<Record<string, unknown>>;
  messages: Array<Record<string, unknown>>;
  posts: Array<Record<string, unknown>>;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readStoreData(): StoredData {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return { orders: [], subscribers: [], messages: [], posts: [] };
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
    };
  } catch {
    return { orders: [], subscribers: [], messages: [], posts: [] };
  }
}

function writeStoreData(data: StoredData): void {
  ensureDataDir();
  const tmpFile = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpFile, STORE_FILE);
}

function getEnvAdminConfig(): { email: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim() || '';
  if (!password) return null;
  const email = (process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL).toLowerCase();
  return { email, password };
}

function isValidEmailFormat(email: string): boolean {
  return email.length >= 5 && email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function safeDigestEqual(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a).digest();
  const db = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(da, db);
}

function signSessionToken(email: string): string {
  const payload = {
    email,
    role: 'admin',
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: unknown;
      role?: unknown;
      exp?: unknown;
    };
    if (
      parsed.role !== 'admin' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminEmail?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminEmail = verified.email;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // ---------------------------------------------------------------------------
  // Admin Login-Only Authentication API (No Create/Signup Route)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/auth/status', (_req: Request, res: Response) => {
    const envCfg = getEnvAdminConfig();
    res.json({
      configured: Boolean(envCfg),
      adminEmail: envCfg?.email || DEFAULT_ADMIN_EMAIL,
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const body = (req.body || {}) as { email?: unknown; password?: unknown };
    const cleanEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawPassword = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmailFormat(cleanEmail) || !rawPassword) {
      res.status(400).json({ error: 'Please enter both admin email and password.' });
      return;
    }

    const envCfg = getEnvAdminConfig();
    if (!envCfg) {
      res.status(503).json({
        error:
          'Admin credentials are not configured on this server yet. Please set ADMIN_EMAIL and ADMIN_PASSWORD in Settings → Secrets.',
      });
      return;
    }

    const emailOk = safeDigestEqual(cleanEmail, envCfg.email);
    const passOk = safeDigestEqual(rawPassword, envCfg.password);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const token = signSessionToken(envCfg.email);
    res.json({ token, email: envCfg.email });
  });

  app.get('/api/admin/auth/verify', requireAdmin, (req: AuthedRequest, res: Response) => {
    res.json({ authenticated: true, email: req.adminEmail });
  });

  // ---------------------------------------------------------------------------
  // Storefront Public & Protected Local Store API
  // ---------------------------------------------------------------------------
  app.get('/api/posts', (_req: Request, res: Response) => {
    const store = readStoreData();
    res.json({ posts: store.posts });
  });

  app.post('/api/admin/posts', requireAdmin, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as { post?: Record<string, unknown> };
    const post = body.post;
    if (!post || typeof post !== 'object' || typeof post.id !== 'string' || typeof post.name !== 'string') {
      res.status(400).json({ error: 'Invalid post payload.' });
      return;
    }
    const store = readStoreData();
    const filtered = store.posts.filter((p) => p.id !== post.id);
    store.posts = [post, ...filtered].slice(0, 100);
    writeStoreData(store);
    res.status(201).json({ post });
  });

  app.delete('/api/admin/posts/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id || '');
    const store = readStoreData();
    store.posts = store.posts.filter((p) => p.id !== targetId);
    writeStoreData(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/data', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const store = readStoreData();
    res.json({
      orders: store.orders,
      subscribers: store.subscribers,
      messages: store.messages,
      posts: store.posts,
    });
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 120) : '';
    const customerEmail = typeof body.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase().slice(0, 160) : '';
    if (!customerName || !isValidEmailFormat(customerEmail)) {
      res.status(400).json({ error: 'Valid customer name and email are required.' });
      return;
    }
    const order = {
      ...body,
      id: typeof body.id === 'string' ? body.id.slice(0, 80) : `ord-${Date.now()}`,
      customerName,
      customerEmail,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const store = readStoreData();
    store.orders = [order, ...store.orders].slice(0, 300);
    writeStoreData(store);
    res.status(201).json({ order });
  });

  app.post('/api/newsletter', (req: Request, res: Response) => {
    const body = (req.body || {}) as { email?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
    if (!isValidEmailFormat(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const store = readStoreData();
    const exists = store.subscribers.some((s) => s.email === email);
    if (!exists) {
      store.subscribers = [
        { id: `sub-${Date.now()}`, email, createdAt: new Date().toISOString() },
        ...store.subscribers,
      ].slice(0, 500);
      writeStoreData(store);
    }
    res.status(201).json({ ok: true });
  });

  app.post('/api/messages', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 160) : '';
    const msgBody = typeof body.body === 'string' ? body.body.trim().slice(0, 2000) : '';
    if (!name || !isValidEmailFormat(email) || !msgBody) {
      res.status(400).json({ error: 'Please fill out name, valid email, and message.' });
      return;
    }
    const store = readStoreData();
    store.messages = [
      {
        id: `msg-${Date.now()}`,
        name,
        email,
        subject,
        body: msgBody,
        status: 'new',
        createdAt: new Date().toISOString(),
      },
      ...store.messages,
    ].slice(0, 300);
    writeStoreData(store);
    res.status(201).json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Frontend Serving (Vite Dev Middleware or Static Production Dist)
  // ---------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ALPHA CARRY boutique server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
