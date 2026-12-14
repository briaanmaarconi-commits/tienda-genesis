import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

test('best sellers rank active products by paid orders and expose only ids', { skip: !process.env.PURCHASE_TEST_DATABASE_URL }, async () => {
  const connection = new URL(process.env.PURCHASE_TEST_DATABASE_URL);
  assert.equal(connection.pathname, '/genesis_test', 'Tests require a dedicated database');
  const { Pool } = await import('pg');
  const setup = new Pool({ connectionString: connection.href });
  const schema = 'best_sellers_test_' + randomUUID().replaceAll('-', '');
  await setup.query(`CREATE SCHEMA ${schema}`);
  connection.searchParams.set('options', `-c search_path=${schema}`);
  Object.assign(process.env, {
    DATABASE_URL: connection.href, GOOGLE_CLIENT_ID: 'test', GOOGLE_CLIENT_SECRET: 'test',
    GOOGLE_REDIRECT_URI: 'https://example.com/auth', SESSION_COOKIE_SECRET: 'x'.repeat(32),
    MERCADOPAGO_ACCESS_TOKEN: 'test', RESEND_API_KEY: 'test', FILE_SIGNING_SECRET: 'x'.repeat(32),
    STORAGE_DIR: '/tmp', PUBLIC_ORIGIN: 'https://example.com', FRONTEND_ORIGIN: 'https://example.com',
  });
  const { pool } = await import('../dist/db/index.js');
  const { registerBestSellerRoutes } = await import('../dist/routes/best-sellers.js');
  const { default: Fastify } = await import('fastify');
  const app = Fastify();
  try {
    await pool.query('CREATE TABLE products (id uuid PRIMARY KEY, active boolean NOT NULL)');
    await pool.query('CREATE TABLE sales (id uuid PRIMARY KEY, status text NOT NULL, created_at timestamptz NOT NULL)');
    await pool.query('CREATE TABLE sale_items (sale_id uuid NOT NULL, product_id uuid, quantity int NOT NULL)');
    const [top, second, inactive, once, cancelled] = Array.from({ length: 5 }, () => randomUUID());
    for (const [id, active] of [[top, true], [second, true], [inactive, false], [once, true], [cancelled, true]]) {
      await pool.query('INSERT INTO products VALUES ($1, $2)', [id, active]);
    }
    const order = async (productId, status, daysAgo = 1, qty = 1) => {
      const sale = randomUUID();
      await pool.query("INSERT INTO sales VALUES ($1, $2, now() - make_interval(days => $3))", [sale, status, daysAgo]);
      await pool.query('INSERT INTO sale_items VALUES ($1, $2, $3)', [sale, productId, qty]);
    };
    for (const s of ['abonado', 'entregada', 'enviada']) await order(top, s);
    await order(second, 'confirmada');
    await order(second, 'abonado', 1, 500); // units don't matter, orders do
    await order(inactive, 'abonado');
    await order(inactive, 'abonado');
    await order(once, 'abonado');
    await order(cancelled, 'cancelada');
    await order(cancelled, 'pendiente');
    await order(once, 'abonado', 400); // outside the window

    await registerBestSellerRoutes(app);
    const res = await app.inject({ url: '/api/best-sellers' });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), { product_ids: [top, second] });
  } finally {
    await app.close();
    await pool.end();
    await setup.query(`DROP SCHEMA ${schema} CASCADE`);
    await setup.end();
  }
});
