import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const dir = await mkdtemp(join(tmpdir(), 'thumbs-'));
Object.assign(process.env, {
  DATABASE_URL: 'postgres://unused', GOOGLE_CLIENT_ID: 'x', GOOGLE_CLIENT_SECRET: 'x', GOOGLE_REDIRECT_URI: 'https://example.test/cb',
  SESSION_COOKIE_SECRET: 'x'.repeat(32), MERCADOPAGO_ACCESS_TOKEN: 'x', RESEND_API_KEY: 'x', FILE_SIGNING_SECRET: 'x'.repeat(32),
  STORAGE_DIR: dir, PUBLIC_ORIGIN: 'https://example.test', FRONTEND_ORIGIN: 'https://example.test',
});
const { default: Fastify } = await import('fastify');
const { registerThumbs } = await import('../dist/storage/thumbs.js');

await mkdir(join(dir, 'products'), { recursive: true });
await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#be7b6f' } }).jpeg().toFile(join(dir, 'products', 'big.jpg'));

const app = Fastify();
await registerThumbs(app);

test('serves a resized webp, snapped to an allowed width, and caches it', async () => {
  const res = await app.inject({ url: '/files/thumb/products/big.jpg?w=350' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['content-type'], 'image/webp');
  const meta = await sharp(res.rawPayload).metadata();
  assert.equal(meta.width, 400);
  assert.deepEqual(await readdir(join(dir, '.thumbs')), ['products__400__big.jpg.webp']);
  const again = await app.inject({ url: '/files/thumb/products/big.jpg?w=400' });
  assert.equal(again.rawPayload.length, res.rawPayload.length);
});

test('rejects private buckets, traversal, missing files and bad widths', async () => {
  for (const url of [
    '/files/thumb/customer-photos/big.jpg?w=400',
    '/files/thumb/products/..%2F..%2Fsecret.jpg?w=400',
    '/files/thumb/products/missing.jpg?w=400',
    '/files/thumb/products/big.jpg?w=abc',
    '/files/thumb/products/big.pdf?w=400',
  ]) {
    assert.equal((await app.inject({ url })).statusCode, 404, url);
  }
});
