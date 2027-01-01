import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { G, clamp, inn, pop, s, useBookFonts } from "./kit";
import { Egg } from "./EnmaShort";
import TJ from "./circ_t.json";

/**
 * 2つの円と地面 — 高校入試 第1巻 第8章 type, bright format, 1080×1920, 19.0 s, loops.
 * Radii 9 and 4, touching each other and the ground, to scale: AB=13, AH=5, HB=PQ=12.
 */
const T = TJ as unknown as Record<string, number> & { w1: number[]; w2: number[]; w3: number[]; w4: number[] };
export const CIRC_FRAMES = s(T.total);
const at = (k: string, plus = 0) => s(T[k] + plus);
type P = [number, number];
const BG = "#FAF9F5", INK = "#1E1E1E", ORG = "#ff9a3c", BLU = "#5cb3f5", RED = "#E53935", PUR = "#8e44ad", GRN = "#1f9d55";
const U = 33.6, GY = 1126, AX = 384, BX = AX + 12 * U;
const A: P = [AX, GY - 9 * U], B: P = [BX, GY - 4 * U], H: P = [AX, B[1]], Pp: P = [AX, GY], Q: P = [BX, GY];
const TILT = (Math.atan2(5, 12) * 180) / Math.PI;
const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const ease = (t: number) => t * t * (3 - 2 * t);

function Tx({ p, size, fill = INK, children, k = 1, o = 1, anchor = "middle", rot = 0 }: { p: P; size: number; fill?: string; children: ReactNode; k?: number; o?: number; anchor?: "middle" | "start" | "end"; rot?: number }) {
  return <text opacity={o} transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${k}) translate(0 ${size * 0.36})`} textAnchor={anchor} fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke="#fff" strokeWidth={size * 0.24} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
const Ln = ({ p, q, c = INK, w = 9, d }: { p: P; q: P; c?: string; w?: number; d?: string }) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={d} />;

function Diagram() {
  const f = useCurrentFrame(), c2 = at("c2"), c3 = at("c3"), c4 = at("c4"), end = at("end"), loop = at("loop");
  // the orange circle rolls in (units, left of contact), touches at frame 13 and rebounds a hair; the last frames roll it back
  const HIT = 13, ro = f >= loop ? -1.15 * ease(inn(f, loop, CIRC_FRAMES - loop)) : f < HIT ? -1.15 * (1 - (f / HIT) ** 1.3) : f < HIT + 12 ? -0.12 * Math.sin(((f - HIT) / 12) * Math.PI) : 0;
  const dx = ro * U, spin = ((ro / 9) * 180) / Math.PI, fin = f >= loop ? 1 - inn(f, loop, 7) : 1, sh = (p: P): P => [p[0] + dx, p[1]];
  const ab = at("c2", T.w2[2]), hb = at("c2", T.w2[4]), work = f >= c2 && f < loop + 7;
  const gAB = ease(inn(f, ab, 12)), gHB = ease(inn(f, hb, 11)), tri = inn(f, hb + 11, 7);
  const sum = at("c3", T.w3[1]), dif = at("c3", T.w3[5]), five = at("c3", T.w3[9]), th13 = at("c3", T.w3[4]), h12 = at("c4", T.w4[2]), gr = at("c4", T.w4[3]), p12 = at("c4", T.w4[5]);
  const drop = ease(inn(f, gr, p12 - gr)), done = f >= p12 && f < loop + 4, egg = f < c2 + 7 || f >= end;
  const nudge = f >= HIT && f < HIT + 16 ? Math.sin(((f - HIT) / 16) * Math.PI * 2) * 11 * (1 - (f - HIT) / 16) : 0;
  const eggY = B[1] - 4 * U - 112, inY = f < end ? -ease(inn(f, c2, 7)) * 900 : f < loop ? -(1 - ease(inn(f, end, 9))) * 900 : 0;
  const stick = f < c2 + 7 && f >= 0 ? 1 : f >= loop ? inn(f, loop, 8) : 0, tip: P = [(AX + BX) / 2 + dx / 2 + Math.sin(f / 4) * 26, GY - 16];
  const qk = 1 + 0.08 * Math.sin(f / 3.2), dimY = GY + 104;
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><rect width={1080} height={1920} fill={BG} />
    <rect x={0} y={GY} width={1080} height={20} fill="#d9d3c3" /><Ln p={[20, GY]} q={[1060, GY]} w={11} />
    <circle cx={A[0] + dx} cy={A[1]} r={9 * U - 5} fill={ORG} stroke={INK} strokeWidth={10} /><g transform={`translate(${A[0] + dx} ${A[1]}) rotate(${spin})`}>{[60, 120, 180, 240, 300].map((d) => <line key={d} x1={0} y1={8.2 * U} x2={0} y2={7.3 * U} transform={`rotate(${d})`} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.75} />)}{f < HIT || f >= loop ? <line x1={0} y1={0} x2={0} y2={9 * U - 6} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}</g>
    <circle cx={B[0]} cy={B[1]} r={4 * U - 5} fill={BLU} stroke={INK} strokeWidth={10} />
    {work && tri > 0 && <polygon points={[A, H, B].map((p) => p.join(",")).join(" ")} fill="#fff27a" opacity={0.9 * tri * fin} />}
    {f >= HIT && f < loop && <Ln p={A} q={Pp} />}<Ln p={B} q={Q} />
    {work && <g opacity={fin}>
      {gHB > 0 && <Ln p={B} q={mix(B, H, gHB)} c={GRN} w={f >= h12 ? 18 : 12} />}
      {gHB >= 1 && <><polyline points={`${H[0]},${H[1] - 30} ${H[0] + 30},${H[1] - 30} ${H[0] + 30},${H[1]}`} fill="none" stroke={INK} strokeWidth={6} /></>}
      {f >= dif && <Ln p={A} q={H} c={PUR} w={18} />}
      {gAB > 0 && <Ln p={A} q={mix(A, B, gAB)} c={RED} w={f >= sum ? 18 : 13} />}
      {f >= gr && <><Ln p={[H[0], H[1] + (GY - H[1]) * drop]} q={[B[0], B[1] + (GY - B[1]) * drop]} c={GRN} w={20} /><Ln p={H} q={[H[0], H[1] + (GY - H[1]) * drop]} c={GRN} w={6} d="2 16" /><Ln p={B} q={[B[0], B[1] + (GY - B[1]) * drop]} c={GRN} w={6} d="2 16" /></>}
    </g>}
    <circle cx={A[0] + dx} cy={A[1]} r={11} fill={INK} /><circle cx={B[0]} cy={B[1]} r={11} fill={INK} />
    {(f < c3 || f >= loop) && <Tx p={[A[0] + dx - 66, A[1] + 4.6 * U]} size={82} anchor="end">9cm</Tx>}
    <Tx p={[B[0] + 16, B[1] + 2.15 * U]} size={54} anchor="start">4cm</Tx>
    {work && <g opacity={fin}>
      {f >= c3 && <Tx p={[H[0] - 20, (H[1] + GY) / 2 + 6]} size={54} anchor="end">4cm</Tx>}
      {f >= ab + 12 && <Tx p={[(A[0] + B[0]) / 2 + 24, (A[1] + B[1]) / 2 - 56]} rot={TILT} size={f >= th13 && f < c4 ? 56 : 66} fill={RED} k={Math.min(1.04, f >= sum ? pop(f, f >= th13 ? th13 : sum, 7) : pop(f, ab + 12, 7))}>{f >= sum && f < c4 ? (f >= th13 ? "9＋4＝13cm" : "9＋4") : "13cm"}</Tx>}
      {f >= dif && <Tx p={[A[0] - 24, (A[1] + H[1]) / 2]} size={f >= five && f < c4 ? 54 : 70} fill={PUR} anchor="end" k={Math.min(1.04, pop(f, f >= five ? five : dif, 7))}>{f < five ? "9−4" : f < c4 ? "9−4＝5cm" : "5cm"}</Tx>}
      {f >= h12 && <Tx p={[(H[0] + B[0]) / 2 + 6, H[1] + 46]} size={66} fill={GRN} k={pop(f, h12, 7)}>12cm</Tx>}
      {f >= hb + 11 && <Tx p={[H[0] - 30, H[1] + 4]} size={50} >H</Tx>}
    </g>}
    <Ln p={[sh(Pp)[0], dimY]} q={[Q[0], dimY]} c={done ? GRN : INK} w={done ? 14 : 8} />{[sh(Pp)[0], Q[0]].map((x, i) => <g key={i}><Ln p={[x, GY + 74]} q={[x, GY + 134]} c={done ? GRN : INK} w={8} /><circle cx={x} cy={GY} r={13} fill={RED} stroke="#fff" strokeWidth={5} /></g>)}
    <Tx p={[(sh(Pp)[0] + Q[0]) / 2, dimY]} size={done ? 104 : 96} fill={done ? GRN : RED} k={done ? pop(f, p12, 7) : qk}>{done ? "12cm" : "？cm"}</Tx>
    {([["A", A, -30, -36, 1], ["B", B, 40, -28, 0], ["P", Pp, -44, 44, 1], ["Q", Q, 44, 44, 0]] as [string, P, number, number, number][]).map(([n, p, x, y, m]) => <Tx key={n} p={[p[0] + x + (m ? dx : 0), p[1] + y]} size={50}>{n}</Tx>)}
    {egg && <g transform={`translate(0 ${inY})`}>
      <g transform={`rotate(${nudge} ${B[0] + 6} ${B[1] - 4 * U})`}><Egg x={B[0] + 6} y={eggY + (f >= end + 9 && f < loop ? -Math.abs(Math.sin((f - end) / 5)) * 16 : 0)} k={0.86} mood={f >= end && f < loop ? "happy" : "fear"} /></g>
    </g>}
    {stick > 0 && inY > -20 && <g opacity={stick}><Ln p={[B[0] + 6 - 110, eggY + 57]} q={tip} c={INK} w={17} /><Ln p={[B[0] + 6 - 110, eggY + 57]} q={tip} c="#ffe45c" w={8} /><circle cx={tip[0]} cy={tip[1]} r={15} fill={RED} stroke={INK} strokeWidth={6} /></g>}
    {f >= HIT && f < HIT + 9 && Array.from({ length: 8 }, (_, i) => { const c = mix(A, B, 9 / 13), a = i * 0.785, r = 24 + (f - HIT) * 9; return <line key={i} x1={c[0] + Math.cos(a) * r} y1={c[1] + Math.sin(a) * r} x2={c[0] + Math.cos(a) * (r + 30)} y2={c[1] + Math.sin(a) * (r + 30)} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={1 - (f - HIT) / 9} />; })}
  </svg>;
}

const big = { fontFamily: G, fontWeight: 700, color: INK, lineHeight: 1.16, whiteSpace: "nowrap", textAlign: "center" } as const;
function Header() {
  const f = useCurrentFrame(), c2 = at("c2"), c3 = at("c3"), c4 = at("c4"), end = at("end"), loop = at("loop"), hb = at("c2", T.w2[4]), h12 = at("c4", T.w4[2]), p12 = at("c4", T.w4[5]), dif = at("c3", T.w3[5]), th13 = at("c3", T.w3[4]), five = at("c3", T.w3[9]);
  const Z = (a: number) => ({ transform: `scale(${0.75 + 0.25 * pop(f, a, 9)})` }), box = { position: "absolute", left: 0, right: 0, top: 274, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 } as const;
  if (f < c2 || f >= loop) return <div style={box}><div style={{ ...big, fontSize: 82 }}><span style={{ background: "#ffe45c", padding: "0 12px" }}>下の2点</span>、</div><div style={{ ...big, fontSize: 112 }}>何cm離れてる？</div></div>;
  if (f < c3) return <div style={box}><div style={{ ...big, fontSize: 50, background: INK, color: "#fff", borderRadius: 50, padding: "6px 36px 3px", ...Z(c2) }}>最初の一手</div><div style={{ ...big, fontSize: 98, ...Z(f >= hb ? hb : c2) }}>{f >= hb ? "直角三角形をつくる" : <><span style={{ color: RED }}>中心</span>を結ぶ</>}</div></div>;
  if (f < c4) return <div style={box}><div style={{ ...big, fontSize: 92, ...Z(c3) }}>斜辺 <span style={{ color: RED }}>9＋4{f >= th13 ? "＝13" : ""}</span></div>{f >= dif && <div style={{ ...big, fontSize: 92, ...Z(dif) }}>縦 <span style={{ color: PUR }}>9−4{f >= five ? "＝5" : ""}</span></div>}</div>;
  if (f < end) return <div style={box}><div style={{ ...big, fontSize: 94, ...Z(c4) }}><span style={{ color: RED }}>13×13</span>−<span style={{ color: PUR }}>5×5</span>＝144</div>{f >= h12 && <div style={{ ...big, fontSize: 76, color: GRN, ...Z(f >= p12 ? p12 : h12) }}>HB＝12cm{f >= p12 ? " → PQ＝12cm" : ""}</div>}</div>;
  return <div style={box}><div style={{ ...big, fontSize: 92, ...Z(end) }}>補助線、すぐ見えた？</div><div style={{ ...big, fontSize: 74, color: "#1E88E5", ...Z(end + 5) }}>コメントで教えて！</div></div>;
}
const CAP: [string, string][] = [["c1", "地面の2点、何センチ離れてる？"], ["c2", "最初の一手は、中心を結んで、\n直角三角形をつくること。"], ["c3", "斜辺は9たす4で13。\n縦は9ひく4で5。"], ["c4", "三平方の定理で、\n横も地面の距離も12センチ！"]];
function Bottom() {
  const f = useCurrentFrame(), end = at("end"), loop = at("loop"), c = f >= loop ? CAP[0] : f >= end ? null : [...CAP].reverse().find(([k]) => f >= at(k) - (k === "c1" ? 9 : 0)), bob = Math.abs(Math.sin((f - end) / 5)) * 14;
  return <>
    {c && <div style={{ position: "absolute", left: 50, right: 120, top: 1352, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: c[0] === "c1" ? "#8a4b00" : INK, color: "#fff", fontSize: 50, lineHeight: 1.28, padding: "12px 30px 8px", borderRadius: 18, whiteSpace: "pre" }}>{c[1]}</span></div>}
    {f >= end && f < loop && <div style={{ position: "absolute", left: 50, right: 120, top: 1352, display: "flex", justifyContent: "center" }}><span style={{ ...big, background: "#ffe45c", fontSize: 66, padding: "16px 46px 12px", borderRadius: 60, transform: `scale(${pop(f, end + 12, 8)})` }}>わかったら👍</span></div>}
    {f >= end + 24 && f < end + 54 && f < loop && <div style={{ position: "absolute", left: 60, top: 1506, display: "flex", alignItems: "center", gap: 12, opacity: interpolate(f, [end + 24, end + 28, end + 49, end + 54], [0, 1, 1, 0], clamp), transform: `translate(${-bob}px, ${bob}px)` }}><svg width={64} height={64}><path d="M56 8 L12 52 M12 18 V52 H46" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></svg><span style={{ ...big, fontSize: 44 }}>本編解説</span></div>}
  </>;
}
export function CircShort() {
  useBookFonts();
  return <AbsoluteFill style={{ background: BG }}><Diagram /><Header /><Bottom /></AbsoluteFill>;
}
