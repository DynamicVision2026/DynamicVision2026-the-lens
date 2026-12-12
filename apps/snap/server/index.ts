import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { createReader } from "../src/reader";
import { adminKey, createAdmin } from "./admin";
import { createApi } from "./app";
import { envInt } from "./limits";
import { FileStore, PASS_SKUS_DEFAULT, Plans, shopifyLinkKey, signingKey } from "./plans";
import { READER_ORIGINS_DEFAULT } from "./readers";
import { Stats, isBot } from "./stats";

const port = Number(process.env.PORT ?? 8080);
const waitlistPath = process.env.WAITLIST_PATH ?? "./data-private/waitlist.jsonl";
const reader = createReader();

const app = new Hono();
const waitlistDir = process.env.WAITLIST_DIR || undefined;
// The invite gate (招待コード) is off unless INVITE_ONLY=1: the app is open to everyone.
const pilotCode = process.env.INVITE_ONLY === "1" ? process.env.PILOT_CODE?.trim() || undefined : undefined;
// Plans (free per month / 1-year pass) are files next to the waitlist (the bucket mount in production).
const planDir = process.env.PLAN_DIR || (waitlistDir ? join(waitlistDir, "..", "plans") : "./data-private/plans");
const store = new FileStore(planDir);
// Book readers' signups (lens.beyondculture.ai/15): their own folder next to the waitlist.
const readers = { dir: waitlistDir ? join(waitlistDir, "..", "readers") : undefined, path: process.env.READERS_PATH ?? "./data-private/readers.jsonl" };
const readerOrigins = process.env.READER_ORIGINS ? [...READER_ORIGINS_DEFAULT, ...process.env.READER_ORIGINS.split(",").map((x) => x.trim()).filter(Boolean)] : undefined;
const secret = await signingKey(planDir, process.env.SIGNING_KEY);
const testNow = !process.env.K_SERVICE && process.env.PLANS_TEST_NOW ? () => Date.parse(process.env.PLANS_TEST_NOW as string) : undefined;
const stats = new Stats(store, testNow);
const plans = new Plans({
  store,
  secret,
  freeTrial: envInt(process.env.FREE_TRIAL, 30),
  passMonthly: envInt(process.env.PASS_MONTHLY, 200),
  // Local screenshot runs only (never on Cloud Run): pretend it is this time, to show the monthly reset.
  now: testNow,
});
const shopify = {
  store: process.env.SHOPIFY_STORE?.trim() || "soul-id-2.myshopify.com",
  token: process.env.SHOPIFY_TOKEN?.trim() || undefined,
  base: process.env.SHOPIFY_BASE?.trim() || undefined, // local tests only
  apiVersion: process.env.SHOPIFY_API_VERSION?.trim() || "2026-07",
  // the ¥5,800 annual plan + the three 視点レンズ courses (each includes a year of つまずきマップ)
  skus: (process.env.PASS_SKUS ?? PASS_SKUS_DEFAULT).split(","),
};
const buyUrl = process.env.BUY_URL?.trim() || "https://soul-id-2.myshopify.com/products/%E3%81%A4%E3%81%BE%E3%81%9A%E3%81%8D%E3%83%9E%E3%83%83%E3%83%97-%E5%B9%B4%E9%96%93%E3%83%97%E3%83%A9%E3%83%B3-1%E5%B9%B4%E9%96%93";
const linkKey = shopifyLinkKey(secret, process.env.SHOPIFY_LINK_KEY);
// Limits are counted in memory: deploy with Cloud Run --max-instances 1.
const api = createApi({
  plans,
  stats,
  linkKey,
  shopify,
  buyUrl,
  reader,
  waitlistPath,
  waitlistDir,
  pilotCode,
  readers,
  readerOrigins,
  readPerIpHour: envInt(process.env.READ_PER_IP_HOUR, 20),
  readDailyCap: envInt(process.env.READ_DAILY_CAP, 3000),
});
app.route("/api", api);
// The founder's dashboard (key: ADMIN_KEY, else plans/admin-key in the bucket).
app.route("/admin", createAdmin({ key: await adminKey(planDir, process.env.ADMIN_KEY), secret, stats, store, waitlist: { dir: waitlistDir, path: waitlistPath }, readers, freeTrial: plans.freeTrial, linkKey, skus: shopify.skus }));
// Landing page views for the dashboard (people only: crawlers and link previews skipped).
app.use("*", async (c, next) => {
  if (c.req.method === "GET" && c.req.path === "/" && !isBot(c.req.header("user-agent"))) void stats.bump("lp_view");
  await next();
});
// Home-screen app files: the right type for the manifest, and the service worker always revalidated.
app.use("/manifest.webmanifest", async (c, next) => {
  await next();
  if (c.res.ok) c.res.headers.set("Content-Type", "application/manifest+json");
});
app.use("/sw.js", async (c, next) => {
  await next();
  if (c.res.ok) c.res.headers.set("Cache-Control", "no-cache");
});
// Landing videos (/lp/*.mp4) are 45–57 MB, but Cloud Run refuses a single response over 32 MiB (it answers 500).
// Browsers open a video with "Range: bytes=0-", i.e. the whole file, so every .mp4 request is answered as a 206 slice
// of at most 8 MiB; players fetch the next slice by themselves.
const VIDEO_CHUNK = 8 * 1024 * 1024;
app.get("/lp/:file", async (c, next) => {
  const name = c.req.param("file");
  if (!name.endsWith(".mp4") || name.includes("..")) return next();
  const path = join("./dist/lp", name);
  let size: number;
  try {
    size = (await stat(path)).size;
  } catch {
    return c.notFound();
  }
  const m = /^bytes=(\d*)-(\d*)$/.exec(c.req.header("range") ?? "");
  let start = 0;
  let end = size - 1;
  if (m && (m[1] || m[2])) {
    if (m[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(Number(m[2]), size - 1);
    } else {
      start = Math.max(0, size - Number(m[2])); // suffix range: the last N bytes
    }
  }
  if (start >= size || start > end) return c.body(null, 416, { "Content-Range": `bytes */${size}` });
  end = Math.min(end, start + VIDEO_CHUNK - 1);
  const body = Readable.toWeb(createReadStream(path, { start, end })) as unknown as ReadableStream;
  return c.body(body, 206, {
    "Content-Type": "video/mp4",
    "Content-Length": String(end - start + 1),
    "Content-Range": `bytes ${start}-${end}/${size}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=3600",
  });
});
app.use("/*", serveStatic({ root: "./dist" }));
// SPA fallback: every non-API route gets index.html.
let indexHtml: string | undefined;
app.get("*", async (c) => {
  if (c.req.path.startsWith("/api/")) return c.notFound();
  indexHtml ??= await readFile(join(process.cwd(), "dist", "index.html"), "utf8");
  return c.html(indexHtml);
});

serve({ fetch: app.fetch, port }, () => {
    // Config summary only — never the pilot code, emails or paths with personal data.
  console.log(
    `Lens Snap listening on :${port} (reader: ${reader.name}, pilot gate: ${pilotCode ? "on" : "off"}, shopify: ${shopify.token ? "on" : "off"}, waitlist: ${waitlistDir ? "dir" : "jsonl"})`,
  );
});
