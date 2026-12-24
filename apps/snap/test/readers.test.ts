import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createAdmin } from "../server/admin";
import { createApi } from "../server/app";
import { MemStore } from "../server/plans";
import { Stats } from "../server/stats";
import { MockReader } from "../src/reader/mock";

const T0 = Date.parse("2026-12-12T03:00:00Z");
const LENS = "https://lens.beyondculture.ai";

function setup(configured = true) {
  const store = new MemStore();
  const stats = new Stats(store, () => T0);
  const dir = mkdtempSync(join(tmpdir(), "rd-"));
  const readers = { dir, path: "" };
  const api = createApi({ reader: new MockReader(), waitlistPath: join(dir, "..", "w.jsonl"), stats, now: () => T0, readers: configured ? readers : undefined });
  return { api, stats, store, readers };
}
const post = (body: unknown, origin = LENS) =>
  ({ method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify(body) }) as RequestInit;

describe("/api/reader (最後の15分 readers, from lens.beyondculture.ai/15)", () => {
  it("stores the email from the 視点レンズ site, with CORS for it", async () => {
    const { api, stats } = setup();
    const r = await api.request("/reader", post({ email: "mama@example.jp", book: "last15", grade: "小5", src: "book" }));
    expect(r.status).toBe(200);
    expect(r.headers.get("access-control-allow-origin")).toBe(LENS);
    const pre = await api.request("/reader", { method: "OPTIONS", headers: { Origin: LENS, "Access-Control-Request-Method": "POST" } });
    expect(pre.headers.get("access-control-allow-origin")).toBe(LENS);
    await stats.bump("lp_view"); // flushes the background write
    expect((await stats.total()).reader).toBe(1);
  });

  it("accepts the 高校入試数学 book (last15-hs) with its grades", async () => {
    const { api } = setup();
    expect((await api.request("/reader", post({ email: "chu3@example.jp", book: "last15-hs", grade: "中3", src: "book" }))).status).toBe(200);
  });

  it("refuses other sites, bad input, and an unconfigured server", async () => {
    const { api } = setup();
    expect((await api.request("/reader", post({ email: "a@b.co", book: "last15" }, "https://evil.example"))).status).toBe(403);
    const bad = await api.request("/reader", post({ email: "nope", book: "last15" }));
    expect(bad.status).toBe(400);
    expect(((await bad.json()) as { fields: string[] }).fields).toContain("email");
    expect((await api.request("/reader", post({ email: "a@b.co", book: "other" }))).status).toBe(400);
    expect((await setup(false).api.request("/reader", post({ email: "a@b.co", book: "last15" }))).status).toBe(404);
  });

  it("shows the readers on /admin and in readers.csv, apart from the waitlist", async () => {
    const { api, stats, store, readers } = setup();
    await api.request("/reader", post({ email: "papa@example.jp", book: "last15", src: "book" }));
    const admin = createAdmin({ key: "k".repeat(12), secret: "s".repeat(64), stats, store, waitlist: { path: "/nonexistent" }, readers, now: () => T0 });
    expect(await (await admin.request("/readers.csv")).text()).not.toContain("papa@");
    const ok = await admin.request("/login", { method: "POST", body: new URLSearchParams({ key: "k".repeat(12) }) });
    const cookie = (ok.headers.get("set-cookie") ?? "").split(";")[0];
    const html = await (await admin.request("/", { headers: { cookie } })).text();
    expect(html).toContain("本の読者登録（最後の15分）（1件）");
    expect(html).toContain("papa@example.jp");
    const csv = await (await admin.request("/readers.csv", { headers: { cookie } })).text();
    expect(csv).toContain('"papa@example.jp","last15","","book"');
  });
});
