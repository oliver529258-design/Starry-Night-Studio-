import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const isProd = process.env.NODE_ENV === 'production';
const app = express();
app.use(express.json({ limit: '1mb' }));

const OWNER_EMAIL = 'oliver529258@gmail.com';
const SESSION_COOKIE = 'starry_admin_session';
const DEFAULTS = {
  site: { logoUrl: '/assets/logo-symbol.png', brandName: 'Starry Night Studio', eyebrow: 'Independent sticker studio', title: 'Small stickers. Big little feelings.', intro: 'Simple, playful stickers made for notebooks, laptops, and everyday moments.', primaryCta: 'See our links', secondaryCta: 'What is coming', shopEyebrow: 'A quick note', shopTitle: 'The shop is coming soon.', shopBody: 'Follow along for new designs, launch news, and small surprises.', shopBadge: 'Coming soon', footer: 'Made under a patient sky' },
  socials: [
    { name: 'Instagram', handle: '@starrynight.studio', url: 'https://www.instagram.com/', description: 'New designs and studio updates.', className: 'instagram' },
    { name: 'TikTok', handle: '@starrynight.studio', url: 'https://www.tiktok.com/', description: 'Short videos and behind-the-scenes moments.', className: 'tiktok' },
    { name: 'Facebook', handle: 'Starry Night Studio', url: 'https://www.facebook.com/', description: 'Announcements and community updates.', className: 'facebook' },
    { name: 'Telegram', handle: '@starrynightstudio', url: 'https://t.me/starrynightstudio', description: 'Notes, launch news, and little things to save.', className: 'telegram' }
  ],
  card: { brandName: 'Starry Night Studio', tagline: 'Small stickers.\nBig little feelings.', descriptor: 'Modern sticker studio', handle: '@starrynight.studio', backTitle: 'Follow the glow.', backBody: 'A sticker studio for small sparks of personality, made for everyday life.', linksLabel: 'Find us online', qrLabel: 'Add your QR here', showQrArea: true }
};

let pool;
async function db() {
  if (!pool) {
    pool = mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 5, maxIdle: 2, idleTimeout: 240000, enableKeepAlive: true });
    await pool.query(`CREATE TABLE IF NOT EXISTS site_settings (id TINYINT PRIMARY KEY, content JSON NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)`);
    const [rows] = await pool.query('SELECT id FROM site_settings WHERE id=1');
    if (!rows.length) await pool.query('INSERT INTO site_settings (id, content) VALUES (1, ?)', [JSON.stringify(DEFAULTS)]);
  }
  return pool;
}
async function getContent() { const p = await db(); const [rows] = await p.query('SELECT content FROM site_settings WHERE id=1'); return rows[0]?.content || DEFAULTS; }
function sessionToken() { const secret = process.env.STARRY_ADMIN_PASSWORD || ''; return crypto.createHmac('sha256', secret).update(OWNER_EMAIL).digest('hex'); }
function secureCookie() { return process.env.NODE_ENV === 'production' || true; }
function isAdmin(req) { return req.cookies?.[SESSION_COOKIE] === sessionToken(); }
function parseCookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(v => { const [k,...rest] = v.trim().split('='); return [k, decodeURIComponent(rest.join('='))]; })); }
app.use((req, _res, next) => { req.cookies = parseCookies(req); next(); });
app.get('/api/content', async (_req, res) => { try { res.json(await getContent()); } catch (e) { console.error('content_read_failed', e.code || 'unknown'); res.status(500).json({ error: 'Unable to load content.' }); } });
app.get('/api/admin/session', (req, res) => res.json({ authenticated: isAdmin(req), email: isAdmin(req) ? OWNER_EMAIL : null }));
app.post('/api/admin/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const expected = process.env.STARRY_ADMIN_PASSWORD || '';
  const ok = email === OWNER_EMAIL && expected.length > 0 && password.length === expected.length && crypto.timingSafeEqual(Buffer.from(password), Buffer.from(expected));
  if (!ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(sessionToken())}; HttpOnly; Path=/; SameSite=None; ${secureCookie() ? 'Secure; ' : ''}Max-Age=86400`);
  res.json({ authenticated: true, email: OWNER_EMAIL });
});
app.post('/api/admin/logout', (req, res) => { res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=None; ${secureCookie() ? 'Secure; ' : ''}Max-Age=0`); res.json({ ok: true }); });
app.post('/api/admin/content', async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Please log in first.' });
  const content = req.body;
  if (!content?.site || !Array.isArray(content.socials) || !content.card) return res.status(400).json({ error: 'Invalid content format.' });
  try { const p = await db(); await p.query('UPDATE site_settings SET content=? WHERE id=1', [JSON.stringify(content)]); res.json({ ok: true, content }); } catch (e) { console.error('content_write_failed', e.code || 'unknown'); res.status(500).json({ error: 'Unable to save changes.' }); }
});

if (isProd) { app.use(express.static(path.join(root, 'dist'))); app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html'))); }
else { const vite = await createViteServer({ root, server: { middlewareMode: true }, appType: 'spa' }); app.use(vite.middlewares); }
const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Starry Night Studio listening on ${port}`));
