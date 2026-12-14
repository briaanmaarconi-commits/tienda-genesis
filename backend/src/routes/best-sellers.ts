import type { FastifyInstance } from "fastify";
import { sql } from "drizzle-orm";
import { db } from "../db/index.js";

// Public "Los más pedidos" ranking for the storefront home. Counts orders (not
// units) of active products over a recent window, web and admin sales alike,
// excluding pending and cancelled ones. Only product ids leave this endpoint,
// in ranked order: never order counts, amounts or customer data.
const WINDOW_DAYS = 180;
const MIN_ORDERS = 2;
const MAX_ITEMS = 8;

export async function registerBestSellerRoutes(app: FastifyInstance) {
  app.get("/api/best-sellers", async (_req, reply) => {
    reply.header("Cache-Control", "public, max-age=600");
    const result = await db.execute(sql`
      SELECT si.product_id
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id AND p.active = true
      WHERE s.status IN ('confirmada', 'abonado', 'enviada', 'entregada')
        AND s.created_at > now() - make_interval(days => ${WINDOW_DAYS})
      GROUP BY si.product_id
      HAVING count(DISTINCT s.id) >= ${MIN_ORDERS}
      ORDER BY count(DISTINCT s.id) DESC, max(s.created_at) DESC
      LIMIT ${MAX_ITEMS}`);
    return { product_ids: (result.rows as any[]).map((r) => String(r.product_id)) };
  });
}
