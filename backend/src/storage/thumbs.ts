import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { FastifyInstance } from "fastify";
import sharp from "sharp";
import { env } from "../env.js";
import { PUBLIC_BUCKETS } from "./index.js";

// Product photos are uploaded straight from phones (2-5 MB each), which left the
// storefront grid empty for seconds. This serves resized WebP copies, generated
// once and cached on disk next to the originals; the originals are never touched.
export const THUMB_WIDTHS = [200, 400, 800, 1200] as const;
const THUMB_EXT = /\.(jpe?g|png|webp|gif)$/i;

const pickWidth = (requested: number) =>
  THUMB_WIDTHS.find((w) => w >= requested) ?? THUMB_WIDTHS[THUMB_WIDTHS.length - 1];

const inflight = new Map<string, Promise<Buffer>>();

async function buildThumb(source: string, target: string, width: number): Promise<Buffer> {
  const out = await sharp(source, { failOn: "none" })
    .rotate() // respect phone EXIF orientation
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  const tmp = `${target}.${process.pid}.tmp`;
  await writeFile(tmp, out);
  await rename(tmp, target);
  return out;
}

export async function registerThumbs(app: FastifyInstance) {
  const cacheDir = join(env.STORAGE_DIR, ".thumbs");
  await mkdir(cacheDir, { recursive: true });

  app.get("/files/thumb/:bucket/:path", async (req, reply) => {
    const { bucket, path } = req.params as { bucket: string; path: string };
    const w = Number((req.query as { w?: string }).w);
    const file = basename(path);
    if (!(PUBLIC_BUCKETS as readonly string[]).includes(bucket) || file !== path || !THUMB_EXT.test(file) || !Number.isFinite(w) || w <= 0) {
      return reply.code(404).send();
    }
    const width = pickWidth(w);
    const source = join(env.STORAGE_DIR, bucket, file);
    try {
      await stat(source);
    } catch {
      return reply.code(404).send();
    }
    const target = join(cacheDir, `${bucket}__${width}__${file}.webp`);

    let body: Buffer;
    try {
      body = await readFile(target);
    } catch {
      let job = inflight.get(target);
      if (!job) {
        job = buildThumb(source, target, width).finally(() => inflight.delete(target));
        inflight.set(target, job);
      }
      try {
        body = await job;
      } catch (err) {
        req.log.warn({ err, bucket, file }, "thumbnail failed, redirecting to original");
        return reply.redirect(`/files/public/${bucket}/${encodeURIComponent(file)}`);
      }
    }
    return reply
      .header("Content-Type", "image/webp")
      .header("Cache-Control", "public, max-age=2592000, immutable")
      .send(body);
  });
}
