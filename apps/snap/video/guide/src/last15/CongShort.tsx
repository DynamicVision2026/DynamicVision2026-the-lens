import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { G, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./cong_t.json";

/**
 * 正三角形が2つ — 高校入試 第1巻 第6章 type, bright format, 1080×1920, 21.0 s, loops.
 * A, B, C on a line, drawn 3:5 (never shown). AE = CD = 7. △ABE turned 60° clockwise about B is △DBC.
 * When the big triangle tilts, AE and CD stay equal but are no longer 7, so that part shows no length.
 */
const T = TJ as Record<string, number>;
export const CONG_FRAMES = s(T.total);
const at = (k: string, plus = 0) => s(T[k] + plus);
type P = [number, number];
const BG = "#FAF9F5", INK = "#1E1E1E", RED = "#E53935", BLUE = "#1E88E5", GREEN = "#2e9e55";
const U = 98, B: P = [90 + 3 * U, 1108];
const pol = (r: number, deg: number): P => [B[0] + r * U * Math.cos((deg * Math.PI) / 180), B[1] - r * U * Math.sin((deg * Math.PI) / 180)];
const mid = (p: P, q: P, t = 0.5): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const str = (...p: P[]) => p.map((q) => q.join(",")).join(" ");
const ease = (t: number) => t * t * (3 - 2 * t);
const off = (p: P, q: P, d: number, t = 0.5): P => { const m = mid(p, q, t), L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [m[0] + ((q[1] - p[1]) / L) * d, m[1] - ((q[0] - p[0]) / L) * d]; };

function Tx({ p, size, fill = INK, children, k = 1, o = 1 }: { p: P; size: number; fill?: string; children: ReactNode; k?: number; o?: number }) {
  return <text opacity={o} transform={`translate(${p[0]} ${p[1] + size * 0.36}) scale(${k})`} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={BG} strokeWidth={size * 0.24} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
function Tick({ p, q, n, c = INK, k = 1 }: { p: P; q: P; n: number; c?: string; k?: number }) {
  const m = mid(p, q), a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  return <g transform={`translate(${m[0]} ${m[1]}) rotate(${a}) scale(${k})`}>{(n === 1 ? [0] : [-9, 9]).map((x) => <line key={x} x1={x} x2={x} y1={-20} y2={20} stroke={c} strokeWidth={8} strokeLinecap="round" />)}</g>;
}
const Ln = ({ p, q, c, w, d }: { p: P; q: P; c: string; w: number; d?: string }) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={d} />;
const wedge = (r: number, a: number, b: number) => { const p = pol(r, a), q = pol(r, b); return `M${B.join(" ")} L${p.join(" ")} A${r * U} ${r * U} 0 0 0 ${q.join(" ")} Z`; };

function Diagram() {
  const f = useCurrentFrame(), c3 = at("c3"), c4 = at("c4"), c5 = at("c5"), end = at("end"), loop = at("loop");
  const p1 = at("c3", 1.43), p2 = at("c3", 2.05), p3 = at("c3", 2.75), r0 = at("c4", 0.3), r1 = at("c4", 1.75), ans = at("c4", 2.64);
  // tilt of the big triangle about B: up, then down, then back on the line
  const tilt = f < c5 || f >= end ? 0 : interpolate(f, [c5 + 6, at("c5", 1.0), at("c5", 2.1), end - 3], [0, 13, -11, 0], { ...clamp, easing: ease });
  const tilting = f >= c5 + 4 && f < end;
  const A = pol(3, 180), D = pol(3, 120), E = pol(5, 60 + tilt), C = pol(5, tilt);
  const fin = f >= loop ? 1 - inn(f, loop, 7) : 1;
  const sh = f >= c3 && f < loop + 7 ? inn(f, c3, 6) * fin : 0;
  const turn = -60 * interpolate(f, [r0, r1], [0, 1], { ...clamp, easing: (t) => (t < 0.8 ? 0.94 * ease(t / 0.8) : 0.94 + 0.06 * ((t - 0.8) / 0.2) ** 2) });
  const rot = f >= r0 && f < c5, back = f >= c5 - 8 && f < c5 ? 1 - inn(f, c5 - 8, 8) : 1;
  const Ar = pol(3, 180 + turn), Er = pol(5, 60 + turn), hit = f >= r1 && f < r1 + 12;
  const snap = f < 9 ? interpolate(f, [0, 8], [40, 15], clamp) : f >= loop + 7 ? interpolate(f, [loop + 7, CONG_FRAMES], [15, 38], clamp) : 15, pulse = 1 + 0.13 * Math.sin(f / 2.8);
  const known = f >= ans && f < loop + 4, hl = (a: number) => f >= a && f < c4;
  const kx = hit ? Math.sin((f - r1) * 2.5) * (12 - (f - r1)) * 1.3 : 0;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx }}>
    <rect x={-40} width={1160} height={1920} fill={BG} />
    {tilting && <Ln p={pol(3.5, 180)} q={pol(5.6, 0)} c="#a9a59a" w={6} d="4 18" />}
    <polygon points={str(A, B, D)} fill="#fff" /><polygon points={str(B, C, E)} fill="#fff" />
    {sh > 0 && <><polygon points={str(D, B, C)} fill={BLUE} opacity={0.3 * sh} />{!rot && <polygon points={str(A, B, E)} fill={RED} opacity={0.3 * sh} />}</>}
    {([[A, B], [B, D], [D, A], [B, C], [C, E], [E, B]] as [P, P][]).map(([p, q], i) => <Ln key={i} p={p} q={q} c={INK} w={11} />)}
    {hl(p3) && <><path d={wedge(0.95, 0, 120)} fill={BLUE} opacity={0.5} /><path d={wedge(0.68, 60, 180)} fill={RED} opacity={0.6} /></>}
    {hl(p1) && f < p2 && <><Ln p={A} q={B} c={GREEN} w={24} /><Ln p={D} q={B} c={GREEN} w={24} /></>}
    {hl(p2) && f < p3 && <><Ln p={B} q={E} c={GREEN} w={24} /><Ln p={B} q={C} c={GREEN} w={24} /></>}
    {tilting && f >= c5 + 10 && <><path d={wedge(0.95, tilt, 120)} fill={BLUE} opacity={0.4} /><path d={wedge(0.68, 60 + tilt, 180)} fill={RED} opacity={0.5} /></>}
    <Ln p={C} q={D} c={BLUE} w={15} />
    <g opacity={rot ? 1 - 0.78 * inn(f, r0, 8) * back : 1}><Ln p={A} q={E} c={RED} w={snap} /></g>
    {[[A, B], [B, D], [D, A]].map(([p, q], i) => <Tick key={i} p={p as P} q={q as P} n={1} />)}{[[B, C], [C, E], [E, B]].map(([p, q], i) => <Tick key={i} p={p as P} q={q as P} n={2} />)}
    {rot && <g opacity={back}><polygon points={str(Ar, B, Er)} fill={RED} opacity={0.42} /><polygon points={str(Ar, B, Er)} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" /><Ln p={Ar} q={Er} c={RED} w={18} /></g>}
    {rot && f < r1 && <path d={`M${pol(5.55, 57).join(" ")} A${5.55 * U} ${5.55 * U} 0 0 1 ${pol(5.55, 22).join(" ")}`} fill="none" stroke={RED} strokeWidth={11} strokeDasharray="22 18" strokeDashoffset={-f * 4} strokeLinecap="round" />}
    {hit && Array.from({ length: 12 }, (_, i) => { const m = mid(D, C), a = i * 0.5236, r = 60 + (f - r1) * 17; return <line key={i} x1={m[0] + Math.cos(a) * r} y1={m[1] + Math.sin(a) * r} x2={m[0] + Math.cos(a) * (r + 46)} y2={m[1] + Math.sin(a) * (r + 46)} stroke="#ffb300" strokeWidth={13} strokeLinecap="round" opacity={1 - (f - r1) / 12} />; })}
    <circle cx={B[0]} cy={B[1]} r={rot ? 19 : 11} fill={rot ? RED : INK} stroke={BG} strokeWidth={rot ? 6 : 0} />
    {!tilting && <>{known ? (rot ? null : <Tx p={off(D, C, 76, 0.58)} size={86} fill={BLUE} o={fin}>7cm</Tx>) : f < r1 || f >= loop ? <Tx p={off(D, C, 74, 0.6)} size={128} fill={BLUE} k={pulse}>？</Tx> : null}
      <Tx p={rot ? off(Ar, Er, 76, 0.58) : off(A, E, 76, 0.58)} size={86} fill={RED}>7cm</Tx></>}
    {tilting && f >= c5 + 6 && <><Tx p={off(A, E, 66, 0.64)} size={100} fill={RED}>＝</Tx><Tx p={off(D, C, 66, 0.6)} size={100} fill={BLUE}>＝</Tx></>}
    {([["A", A, -30, 42], ["B", B, 0, 58], ["C", C, 30, 42], ["D", D, -14, -40], ["E", E, 10, -40]] as [string, P, number, number][]).map(([n, p, dx, dy]) => <Tx key={n} p={[p[0] + dx, p[1] + dy]} size={58}>{n}</Tx>)}
  </svg>;
}

const big = { fontFamily: G, fontWeight: 700, color: INK, lineHeight: 1.16, whiteSpace: "nowrap", textAlign: "center" } as const;
function Row({ a, n, c, children }: { a: number; n: string; c: string; children: ReactNode }) {
  const f = useCurrentFrame();
  return <div style={{ ...big, fontSize: 62, display: "flex", alignItems: "center", gap: 18, opacity: f >= a ? 1 : 0, transform: `scale(${f >= a ? 0.8 + 0.2 * pop(f, a, 9) : 1})`, transformOrigin: "left" }}><span style={{ background: c, color: "#fff", borderRadius: 50, width: 76, height: 76, fontSize: n === "｜｜" ? 34 : 44, letterSpacing: n === "｜｜" ? -14 : 0, textIndent: n === "｜｜" ? -8 : 0, lineHeight: "78px", flex: "none" }}>{n}</span>{children}</div>;
}
function Header() {
  const f = useCurrentFrame(), c2 = at("c2"), c3 = at("c3"), c4 = at("c4"), r1 = at("c4", 1.75), ans = at("c4", 2.64), c5 = at("c5"), end = at("end"), loop = at("loop");
  const Z = (a: number) => ({ transform: `scale(${0.75 + 0.25 * pop(f, a, 9)})` });
  const box = { position: "absolute", left: 0, right: 0, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 } as const;
  if (f < c3 || f >= loop) return <div style={box}><div style={{ ...big, fontSize: 80 }}>正三角形の<span style={{ background: "#ffe45c", padding: "0 10px" }}>辺の長さナシ。</span></div><div style={{ ...big, fontSize: 158 }}><span style={{ color: BLUE }}>CD</span>は何cm？</div></div>;
  if (f < c4) return <div style={{ ...box, alignItems: "flex-start", left: 84, gap: 14 }}><Row a={at("c3", 1.43)} n="｜" c={GREEN}>AB＝DB<span style={{ fontSize: 42 }}>（小さい正三角形）</span></Row><Row a={at("c3", 2.05)} n="｜｜" c={GREEN}>BE＝BC<span style={{ fontSize: 42 }}>（大きい正三角形）</span></Row><Row a={at("c3", 2.75)} n="∠" c={GREEN}>間の角 60°＋60°＝<span style={{ color: RED }}>120°</span></Row></div>;
  if (f < c5) return <div style={box}><div style={{ ...big, fontSize: 92, ...Z(c4) }}>{f < r1 ? <>Bを中心に <span style={{ color: RED }}>60°</span> 回すと…</> : "△ABE ≡ △DBC"}</div>{f >= r1 && <div style={{ ...big, fontSize: f >= ans ? 160 : 130, ...Z(f >= ans ? ans : r1) }}>{f >= ans ? <><span style={{ color: BLUE }}>CD</span>＝<span style={{ color: RED }}>7cm！</span></> : "ピタッ！"}</div>}</div>;
  if (f < end) return <div style={box}><div style={{ ...big, fontSize: 82, ...Z(c5) }}>実は…一直線じゃなくても</div><div style={{ ...big, fontSize: 150, ...Z(at("c5", 0.85)) }}><span style={{ color: RED }}>AE</span>＝<span style={{ color: BLUE }}>CD</span>！</div></div>;
  return <div style={box}><div style={{ ...big, fontSize: 122, ...Z(end) }}>暗算で解けた？</div><div style={{ ...big, fontSize: 74, color: BLUE, ...Z(end + 6) }}>コメントで教えて！</div></div>;
}
const CAP: [string, string][] = [["c1", "正三角形の辺の長さは、ナシ。\nCD、出せる？"], ["c2", "ヒントは、正三角形が2つ。"], ["c3", "赤と青の三角形。2つの辺が同じで、\n間の角もどっちも120°。"], ["c4", "だから60°回すと、ピタッと重なる！\n答えは7cm！"], ["c5", "しかもこれ、一直線じゃなくても、\nいつも同じ長さ！"]];
function Bottom() {
  const f = useCurrentFrame(), end = at("end"), loop = at("loop"), c2 = at("c2"), c3 = at("c3");
  const c = f >= loop ? CAP[0] : f >= end ? null : [...CAP].reverse().find(([k]) => f >= at(k) - (k === "c1" ? 9 : 0));
  return <>
    {f >= c2 - 2 && f < c3 && <div style={{ position: "absolute", left: 90, right: 150, top: 1222, ...big, fontSize: 50 }}>暗算でいけたらすごい<div style={{ marginTop: 10, height: 26, borderRadius: 20, background: "#e4e0d4", overflow: "hidden" }}><div style={{ height: "100%", width: `${interpolate(f, [c2, c3], [100, 0], clamp)}%`, background: RED, borderRadius: 20 }} /></div></div>}
    {f >= at("c5", 0.9) && f < end && <div style={{ position: "absolute", left: 50, right: 110, top: 1284, ...big, fontSize: 48, opacity: inn(f, at("c5", 0.9), 5) }}>間の角は、どちらも「60°＋共通の角」</div>}
    {c && <div style={{ position: "absolute", left: 50, right: 110, top: 1368, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: INK, color: "#fff", fontSize: 48, lineHeight: 1.3, padding: "14px 30px 10px", borderRadius: 18, whiteSpace: "pre" }}>{c[1]}</span></div>}
    {f >= end && f < loop && <div style={{ position: "absolute", left: 50, right: 110, top: 1290, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: "#ffe45c", fontSize: 66, padding: "20px 44px 16px", borderRadius: 60, transform: `scale(${pop(f, end + 14, 8) * (1 + 0.02 * Math.sin(f / 4))})` }}>スッキリしたら👍</span></div>}
    {f >= end + 24 && f < end + 54 && <div style={{ position: "absolute", left: 60, top: 1500, display: "flex", alignItems: "center", gap: 12, opacity: interpolate(f, [end + 24, end + 28, end + 49, end + 54], [0, 1, 1, 0], clamp), transform: `translate(${-Math.abs(Math.sin((f - end) / 5)) * 14}px, ${Math.abs(Math.sin((f - end) / 5)) * 14}px)` }}><svg width={64} height={64}><path d="M56 8 L12 52 M12 18 V52 H46" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg><span style={{ ...big, fontSize: 44 }}>本編解説</span></div>}
  </>;
}
export function CongShort() {
  useBookFonts();
  return <AbsoluteFill style={{ background: BG }}><Diagram /><Header /><Bottom /></AbsoluteFill>;
}
