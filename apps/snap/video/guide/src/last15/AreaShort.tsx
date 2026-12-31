import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { G, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./area_t.json";

/**
 * スイカの面積比 — 高校入試 第1巻 第7章 type, bright format, 1080×1920, 19.0 s, loops.
 * Equilateral slice cut twice parallel to BC into equal thirds of AB. Top 2 → cumulative 2, 8, 18 → bottom 10.
 */
const T = TJ as unknown as Record<string, number> & { w3: number[]; w4: number[]; w2: number[] };
export const AREA_FRAMES = s(T.total);
const at = (k: string, plus = 0) => s(T[k] + plus);
type P = [number, number];
const BG = "#FAF9F5", INK = "#1E1E1E", FLESH = "#ef4351", RIND = "#2fa04a", YEL = "#ffd42e", BLUE = "#1E88E5";
const H = 740, W = (H * 2) / Math.sqrt(3), A: P = [500, 446];
/** point at depth t (0 = A, 1 = BC) and side u (0 = AB, 1 = AC) */
const pt = (t: number, u: number): P => [A[0] + (u - 0.5) * W * t, A[1] + H * t];
const str = (...p: P[]) => p.map((q) => q.join(",")).join(" ");
const ease = (t: number) => t * t * (3 - 2 * t);
const piece = (i: number) => (i === 0 ? str(pt(0, 0), pt(1 / 3, 0), pt(1 / 3, 1)) : str(pt(i / 3, 0), pt((i + 1) / 3, 0), pt((i + 1) / 3, 1), pt(i / 3, 1)));
const rind = (i: number) => (i === 2 ? [[pt(2 / 3, 0), pt(1, 0), pt(1, 1), pt(2 / 3, 1)]] : i === 1 ? [[pt(1 / 3, 0), pt(2 / 3, 0)], [pt(1 / 3, 1), pt(2 / 3, 1)]] : [[pt(1 / 3, 0), pt(0, 0), pt(1 / 3, 1)]]);
/** the 9 small triangles: row 0 has 1, row 1 has 3, row 2 has 5 */
const node = (r: number, k: number): P => [A[0] + (k - r / 2) * (W / 3), A[1] + (r * H) / 3];
const SMALL = [0, 1, 2].flatMap((r) => Array.from({ length: 2 * r + 1 }, (_, i) => { const k = i >> 1; return { r, i, p: (i % 2 ? [node(r, k), node(r, k + 1), node(r + 1, k + 1)] : [node(r, k), node(r + 1, k), node(r + 1, k + 1)]) as [P, P, P] }; }));
const cen = (p: P[]): P => [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];

function Tx({ p, size, fill = INK, halo = BG, children, k = 1, o = 1, anchor = "middle" }: { p: P; size: number; fill?: string; halo?: string; children: ReactNode; k?: number; o?: number; anchor?: "middle" | "start" | "end" }) {
  return <text opacity={o} transform={`translate(${p[0]} ${p[1] + size * 0.36}) scale(${k})`} textAnchor={anchor} fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={halo} strokeWidth={size * 0.22} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
/** measuring line beside the slice from A down to depth t */
function Side({ t, side, d, c, a, children, size }: { t: number; side: -1 | 1; d: number; c: string; a: number; children: ReactNode; size: number }) {
  const f = useCurrentFrame(), g = interpolate(f, [a, a + 9], [0, 1], { ...clamp, easing: ease });
  if (f < a) return null;
  const n: P = [side * Math.cos(Math.PI / 6) * d, -Math.sin(Math.PI / 6) * d], u = side < 0 ? 0 : 1, p = pt(0, u), q = pt(t * g, u), m = pt(t * (t === 1 ? 0.6 : 0.66), u), o = (v: P): P => [v[0] + n[0], v[1] + n[1]], cap = (v: P) => { const w = o(v); return <line x1={w[0] - n[0] / d * 13} y1={w[1] - n[1] / d * 13} x2={w[0] + n[0] / d * 13} y2={w[1] + n[1] / d * 13} stroke={c} strokeWidth={8} strokeLinecap="round" />; };
  return <g><line x1={o(p)[0]} y1={o(p)[1]} x2={o(q)[0]} y2={o(q)[1]} stroke={c} strokeWidth={9} strokeLinecap="round" />{cap(p)}{cap(q)}<Tx p={o(m)} size={size} fill={c} k={pop(f, a + 4, 8)}>{children}</Tx></g>;
}
const C3 = ["#1E88E5", "#8e44ad", "#1E1E1E"];

function Slice() {
  const f = useCurrentFrame(), a2 = at("a2"), end = at("end"), loop = at("loop");
  // how far the pieces stand apart: .3 at frame 0 and again at the very end
  const sep = f < a2 - 8 ? interpolate(f, [0, 16], [0.3, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 }) : f < end ? 1 - ease(inn(f, a2 - 8, 12)) : f < loop ? ease(inn(f, end, 14)) : interpolate(f, [loop, AREA_FRAMES], [1, 0.3], { ...clamp, easing: ease });
  const small = ease(inn(f, a2 - 8, 14)) - 0.35 * ease(inn(f, end - 4, 14)) - 0.65 * ease(interpolate(f, [loop, AREA_FRAMES], [0, 1], clamp)), z = 1 - 0.15 * small;
  const grid = at("a4", T.w4[1]), ten = at("a4", T.w4[3]), fin = f >= loop ? 1 - inn(f, loop, 8) : 1, solved = f >= ten && f < loop + 8;
  const o1 = a2 + 4, o2 = at("a2", T.w2[1]), o3 = at("a2", T.w2[2]), oc = f >= a2 && f < grid ? 1 : 0;
  const cum = [6, 7, 8].map((i) => at("a3", T.w3[i])), len = [o1, o2, o3];
  const outline = (t: number, a: number, c: string) => f >= a && oc ? <polygon points={str(pt(0, 0), pt(t, 0), pt(t, 1))} fill={c} fillOpacity={f < a + 12 ? 0.32 * (1 - (f - a) / 12) : 0} stroke={c} strokeWidth={f < a + 8 ? 26 - (f - a) * 1.5 : 13} strokeLinejoin="round" /> : null;
  const grd = f >= grid && f < loop + 8, pulse = 1 + 0.1 * Math.sin(f / 3);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><rect width={1080} height={1920} fill={BG} />
    <g transform={`translate(500 ${446 + 108 * small}) scale(${z}) translate(-500 -446)`}>
      {[2, 1, 0].map((i) => <g key={i} transform={`translate(0 ${(i - 1) * 30 * sep})`}>
        {rind(i).map((l, k) => <polyline key={k} points={str(...l)} fill="none" stroke={RIND} strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" />)}
        <polygon points={piece(i)} fill={i === 2 ? YEL : FLESH} stroke={i === 2 ? YEL : FLESH} strokeWidth={2} />
        {rind(i).map((l, k) => <polyline key={k} points={str(...l)} fill="none" stroke="#d9f2c4" strokeWidth={7} strokeLinejoin="round" />)}
        {i < 2 && Array.from({ length: i ? 12 : 3 }, (_, k) => { const t = i ? 0.39 + 0.23 * random(`t${k}`) : 0.13 + k * 0.035, u = i ? (k + 0.5) / 12 : 0.5 + (k - 1) * 0.3 * (k ? 1 : 0), p = pt(t, i ? 0.08 + 0.84 * u : u); return <ellipse key={k} cx={p[0]} cy={p[1]} rx={7} ry={11} fill="#4a1013" opacity={grd ? 0.25 : 1} transform={`rotate(${random(`r${k}`) * 50 - 25} ${p[0]} ${p[1]})`} />; })}
      </g>)}
      {sep < 0.02 && [1 / 3, 2 / 3].map((t) => <line key={t} x1={pt(t, 0)[0]} y1={pt(t, 0)[1]} x2={pt(t, 1)[0]} y2={pt(t, 1)[1]} stroke="#fff" strokeWidth={8} />)}
      {grd && SMALL.map(({ r, i, p }, k) => { const a = grid + r * 5 + i * 2; if (f < a) return null; const c = cen(p), dy = (r - 1) * 30 * sep; return <g key={k} opacity={fin} transform={`translate(0 ${dy})`}><polygon points={str(...p)} fill="#fff" fillOpacity={interpolate(f, [a, a + 8], [0.75, 0], clamp)} stroke="#fff" strokeWidth={7} strokeLinejoin="round" />{!solved && <Tx p={[c[0], c[1] + (i % 2 ? -4 : 6)]} size={76} fill={INK} halo="#fff" k={pop(f, a + 1, 7)}>2</Tx>}</g>; })}
      {outline(1 / 3, o1, C3[0])}{outline(2 / 3, o2, C3[1])}{outline(1, o3, C3[2])}
      {!grd || solved ? <g transform={`translate(0 ${-30 * sep})`}><Tx p={[500, A[1] + H * 0.262]} size={66} fill={INK} halo="#fff">2cm²</Tx></g> : null}
      {f >= loop || !grd ? <g transform={`translate(0 ${30 * sep})`}><Tx p={[500, A[1] + H * 0.835]} size={210} fill={INK} halo="#fff" k={pulse} o={f >= loop ? inn(f, loop + 3, 6) : 1}>？</Tx></g> : null}
      {solved && <g transform={`translate(0 ${30 * sep})`}><Tx p={[500, A[1] + H * 0.835]} size={150} fill="#d32f2f" halo="#fff" k={pop(f, ten, 7)} o={fin}>10cm²</Tx></g>}
      {f >= a2 && f < grid && <><Side t={1 / 3} side={-1} d={44} c={C3[0]} a={len[0]} size={84}>1</Side><Side t={2 / 3} side={-1} d={92} c={C3[1]} a={len[1]} size={84}>2</Side><Side t={1} side={-1} d={140} c={C3[2]} a={len[2]} size={84}>3</Side>
        {([[1 / 3, "計2cm²"], [2 / 3, "計8cm²"], [1, "計18cm²"]] as [number, string][]).map(([t, l], i) => f >= cum[i] ? <Tx key={i} p={t === 1 ? [500, pt(1, 0)[1] + 72] : [pt(t, 1)[0] + 18, pt(t, 1)[1] - 40]} anchor={t === 1 ? "middle" : "start"} size={t === 1 ? 92 : 58} fill={C3[i]} k={pop(f, cum[i], 8)}>{l}</Tx> : null)}</>}
    </g>
  </svg>;
}

const big = { fontFamily: G, fontWeight: 700, color: INK, lineHeight: 1.16, whiteSpace: "nowrap", textAlign: "center" } as const;
const box = { position: "absolute", left: 0, right: 80, top: 290, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 } as const;
function Header() {
  const f = useCurrentFrame(), a2 = at("a2"), a3 = at("a3"), a4 = at("a4"), end = at("end"), loop = at("loop");
  const Z = (a: number) => ({ transform: `scale(${0.75 + 0.25 * pop(f, a, 9)})` }), sq = at("a3", T.w3[5]), ten = at("a4", T.w4[3]), low = { ...box, top: 270 };
  const col = (t: string[], c = C3) => t.map((x, i) => <span key={i}>{i ? "：" : ""}<span style={{ color: c[i] }}>{x}</span></span>);
  if (f < a2 - 4 || f >= loop) return <div style={{ ...low, left: 0 }}><div style={{ ...big, fontSize: 92 }}>上が2cm²。<span style={{ background: YEL, padding: "0 14px" }}>黄色は？</span></div></div>;
  if (f < a3) return <div style={low}><div style={{ ...big, fontSize: 48, background: INK, color: "#fff", borderRadius: 50, padding: "6px 34px 3px", ...Z(a2 - 4) }}>最初の一手</div><div style={{ ...big, fontSize: 96, ...Z(a2) }}>相似な図形をさがす</div></div>;
  if (f < a4) return <div style={low}><div style={{ ...big, fontSize: 78 }}>長さ　{col(["1", "2", "3"])}</div>{f >= sq && <div style={{ ...big, fontSize: 88, ...Z(sq) }}>面積　{col(["1", "4", "9"])}</div>}</div>;
  if (f < end) return <div style={low}><div style={{ ...big, fontSize: f < ten ? 128 : 82 }}>18−8＝10</div>{f >= ten && <div style={{ ...big, fontSize: 100, color: "#d32f2f", ...Z(ten) }}>黄色は 10cm²！</div>}</div>;
  return <div style={low}><div style={{ ...big, fontSize: 98, ...Z(end) }}>最初はA？B？C？</div><div style={{ ...big, fontSize: 68, color: BLUE, ...Z(end + 5) }}>コメントで教えて！</div></div>;
}
const CAP: [string, string][] = [["a1", "一番上は2平方センチ。\n黄色は何平方センチ？"], ["a2", "最初の一手は、上の三角形と\n相似な図形を探すこと。"], ["a3", "長さが1、2、3なら、\n面積は2乗して、1、4、9。"], ["a4", "18から8をひいて、\n黄色は10平方センチ！"]];
function Bottom() {
  const f = useCurrentFrame(), a2 = at("a2"), end = at("end"), loop = at("loop"), hook = f < a2 - 6 || f >= loop, c = f >= loop ? CAP[0] : f >= end ? null : [...CAP].reverse().find(([k]) => f >= at(k) - (k === "a1" ? 9 : 0));
  const hold = f >= at("a1", T.d1) && f < a2 - 6;
  return <>
    {(hook || f >= end) && <div style={{ position: "absolute", left: 40, right: 120, top: 1262, display: "flex", justifyContent: "center", gap: 20, transform: `scale(${hold ? 1 + 0.04 * Math.abs(Math.sin((f - at("a1", T.d1)) / 5)) : 1})` }}>{[["A", "2cm²"], ["B", "6cm²"], ["C", "10cm²"]].map(([l, v]) => { const ok = !hook && l === "C"; return <div key={l} style={{ ...big, fontSize: 56, background: ok ? "#d32f2f" : "#fff", color: ok ? "#fff" : INK, border: `6px solid ${ok ? "#d32f2f" : INK}`, borderRadius: 24, padding: "8px 24px 3px" }}><span style={{ color: ok ? "#fff" : BLUE, marginRight: 14 }}>{l}</span>{v}</div>; })}</div>}
    {c && <div style={{ position: "absolute", left: 50, right: 120, top: 1384, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: INK, color: "#fff", fontSize: 48, lineHeight: 1.28, padding: "12px 30px 8px", borderRadius: 18, whiteSpace: "pre" }}>{c[1]}</span></div>}
    {f >= end && f < loop && <div style={{ position: "absolute", left: 50, right: 120, top: 1392, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: "#ffe45c", fontSize: 62, padding: "16px 44px 12px", borderRadius: 60, transform: `scale(${pop(f, end + 10, 8)})` }}>わかったら👍</span></div>}
    {f >= end + 16 && f < end + 46 && f < loop && <div style={{ position: "absolute", left: 60, top: 1520, display: "flex", alignItems: "center", gap: 12, opacity: interpolate(f, [end + 16, end + 20, end + 41, end + 46], [0, 1, 1, 0], clamp), transform: `translate(${-Math.abs(Math.sin((f - end) / 5)) * 14}px, ${Math.abs(Math.sin((f - end) / 5)) * 14}px)` }}><svg width={64} height={64}><path d="M56 8 L12 52 M12 18 V52 H46" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg><span style={{ ...big, fontSize: 44 }}>本編解説</span></div>}
  </>;
}
export function AreaShort() {
  useBookFonts();
  return <AbsoluteFill style={{ background: BG }}><Slice /><Header /><Bottom /></AbsoluteFill>;
}
