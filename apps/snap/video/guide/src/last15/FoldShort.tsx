import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { G, HANDF, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./fold_t.json";

/**
 * 折り返し, clean format (no characters, no end card) — 高校入試 第1巻 第5章 type, 1080×1920, 22.0 s, loops.
 * A(0,8) B(0,0) C(10,0) D(10,8); D folds onto E(6,0) on BC, crease AF, F(10,3). △ABE∽△ECF, 2:1 → CF=3.
 */
const T0 = TJ as Record<string, number>;
export const FOLD_FRAMES = s(T0.total);
const g = (n: number, plus = 0) => s(T0[`g0${n}`] + plus);
const d = (n: number) => T0[`d0${n}`];
type P = [number, number];
const NAVY = "#0b1730", INK = "#0b1730", YEL = "#ffe14a", RED = "#ff3b47", BLUE = "#1f7bff", CORAL = "#ff6a4d", GOLD = "#ffc21a", W = "#fff";
const U = 75, X0 = 100, Y0 = 1172;
const pt = (x: number, y: number): P => [X0 + x * U, Y0 - y * U];
const A = pt(0, 8), B = pt(0, 0), C = pt(10, 0), D = pt(10, 8), E = pt(6, 0), F = pt(10, 3);
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const str = (...p: P[]) => p.map((q) => q.join(",")).join(" ");
const ease = (t: number) => t * t * (3 - 2 * t);
const LOOP = s(T0.voEnd), TH0 = 0.68;
const foot = ((): P => { const v = [F[0] - A[0], F[1] - A[1]], k = ((D[0] - A[0]) * v[0] + (D[1] - A[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2); return [A[0] + v[0] * k, A[1] + v[1] * k]; })();
/** corner D while the flap turns about AF (th 0 = flat, 1 = folded onto E), lifted towards the viewer */
const corner = (th: number): P => { const c = Math.cos(th * Math.PI), l = Math.sin(th * Math.PI) * 0.2; const p: P = [foot[0] + (D[0] - foot[0]) * c, foot[1] + (D[1] - foot[1]) * c]; return [p[0] + (p[0] - 464) * l, p[1] + (p[1] - 1000) * l]; };

function Tx({ p, size, fill = W, stroke = INK, sw, children, k = 1, rot = 0, font = G, o = 1 }: { p: P; size: number; fill?: string; stroke?: string; sw?: number; children: ReactNode; k?: number; rot?: number; font?: string; o?: number }) {
  return <text opacity={o} transform={`translate(${p[0]} ${p[1] + size * 0.36}) rotate(${rot}) scale(${k})`} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw ?? size * 0.2} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
/** angle mark at E between two screen directions (degrees, counter-clockwise) */
const wedge = (r: number, a: number, b: number) => { const q = (t: number): P => [E[0] + r * Math.cos((t * Math.PI) / 180), E[1] - r * Math.sin((t * Math.PI) / 180)]; return `M${E.join(" ")} L${q(a).join(" ")} A${r} ${r} 0 0 0 ${q(b).join(" ")} Z`; };
const aF = (Math.atan2(3, 4) * 180) / Math.PI, aA = 90 + aF;
function Curve({ p, c, q, at, dur = 12 }: { p: P; c: P; q: P; at: number; dur?: number }) {
  const f = useCurrentFrame(), t = interpolate(f, [at, at + dur], [0, 1], clamp);
  if (t <= 0) return null;
  const b = (u: number): P => lerp(lerp(p, c, u), lerp(c, q, u), u), pts = Array.from({ length: 31 }, (_, i) => b((i / 30) * t)), e = pts[30], v = pts[28], an = (Math.atan2(e[1] - v[1], e[0] - v[0]) * 180) / Math.PI;
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">{[[34, "#ffc21a", 0.35], [22, INK, 1], [13, GOLD, 1]].map(([w, col, o], i) => <g key={i} opacity={o as number}><polyline points={str(...pts)} stroke={col as string} strokeWidth={w as number} /><polyline points="-30,-22 0,0 -30,22" transform={`translate(${e[0]} ${e[1]}) rotate(${an})`} stroke={col as string} strokeWidth={w as number} /></g>)}</g>;
}

function Diagram() {
  const f = useCurrentFrame(), trap = g(2), mv = g(3), sim = g(4), so = g(5), so2 = g(6), cta = g(7);
  const th = f >= LOOP ? interpolate(f, [LOOP, FOLD_FRAMES], [1, TH0], { ...clamp, easing: ease }) : interpolate(f, [0, 17], [TH0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 2 });
  const Dp = corner(th), out = f >= LOOP ? interpolate(f, [LOOP, LOOP + 7], [1, 0], clamp) : 1, fold = th > 0.985;
  const z = 1 + 0.055 * (ease(inn(f, mv, 12)) - ease(inn(f, so - 6, 12))), pulse = 1 + 0.12 * Math.sin(f / 3.2);
  const shade = inn(f, sim, 8) * out, half1 = so + s(d(5) * 0.7), four = so + s(d(5) * 0.47), half2 = so2 + s(d(6) * 0.2), ans = so2 + s(d(6) * 0.58);
  const fly = ease(interpolate(f, [sim + 14, sim + 44], [0, 1], clamp)), ghost = f >= sim + 14 && f < so ? 1 : 0;
  // △ABE turned a quarter and halved lands exactly on △ECF (A→E, B→C, E→F)
  const Bq = lerp(B, C, fly), arm = (len: number, deg: number): P => { const k = 1 - 0.5 * fly, r = ((deg + 90 * fly) * Math.PI) / 180; return [Bq[0] + len * k * Math.cos(r), Bq[1] - len * k * Math.sin(r) - Math.sin(fly * Math.PI) * 0]; };
  const solved = f >= ans && f < LOOP + 7;
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <defs><pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke="#5f86c9" strokeWidth="1.6" opacity="0.28" /></pattern><filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000" floodOpacity="0.45" /></filter></defs>
    <rect width={1080} height={1920} fill={NAVY} /><rect width={1080} height={1920} fill="url(#grid)" />
    <g transform={`translate(${E[0]} ${E[1]}) scale(${z}) translate(${-E[0]} ${-E[1]})`}>
      <polyline points={str(A, D, F)} fill="none" stroke="#a9c4f5" strokeWidth={6} strokeDasharray="16 14" />
      <polygon points={str(A, B, C, F)} fill="#fff" />
      <polygon points={str(A, B, E)} fill={BLUE} opacity={0.42 * shade} /><polygon points={str(E, C, F)} fill={CORAL} opacity={0.6 * shade} />
      <polyline points={str(A, B, C, F)} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><polyline points={str(A, B, C, F)} fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={0} />
      <polygon points={str(A, Dp, F)} fill={fold ? "#ffe9a8" : "#ffd766"} stroke={INK} strokeWidth={9} strokeLinejoin="round" filter={fold ? undefined : "url(#sh)"} />
      <line x1={A[0]} y1={A[1]} x2={F[0]} y2={F[1]} stroke="#e08a00" strokeWidth={9} strokeDasharray="22 12" />
      {f >= mv && f < so + 10 && fold && <g opacity={1 - inn(f, so, 8)}>
        <g opacity={inn(f, mv + 2, 5)}><path d={wedge(118, aF, aA)} fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><Tx p={[E[0] + 118 * Math.cos(((aF + 45) * Math.PI) / 180) * 1.45, E[1] - 118 * Math.sin(((aF + 45) * Math.PI) / 180) * 1.45]} size={62} fill={YEL} k={pop(f, mv + 3, 8)}>90°</Tx></g>
        {f >= mv + s(d(3) * 0.6) && <g><path d={wedge(92, aA, 180)} fill={BLUE} stroke={INK} strokeWidth={5} /><path d={wedge(104, 0, aF)} fill={CORAL} stroke={INK} strokeWidth={5} />
          <Tx p={[E[0] - 128, E[1] - 58]} size={74} fill="#8fc0ff" k={pop(f, mv + s(d(3) * 0.6), 7)}>○</Tx><Tx p={[E[0] + 148, E[1] - 46]} size={74} fill="#ffb3a3" k={pop(f, mv + s(d(3) * 0.6) + 5, 7)}>×</Tx></g>}
      </g>}
      {ghost > 0 && <polygon points={str(arm(8 * U, 90), Bq, arm(6 * U, 0))} fill={BLUE} opacity={0.62} stroke="#0a3d99" strokeWidth={8} strokeLinejoin="round" />}
      {solved && <line x1={C[0]} y1={C[1]} x2={F[0]} y2={F[1]} stroke={GOLD} strokeWidth={22} strokeLinecap="round" opacity={out} />}
      {!solved && <line x1={C[0]} y1={C[1]} x2={F[0]} y2={F[1]} stroke={RED} strokeWidth={18} strokeLinecap="round" />}
      {f >= four && f < LOOP + 7 && <line x1={E[0]} y1={E[1]} x2={C[0]} y2={C[1]} stroke={CORAL} strokeWidth={18} strokeLinecap="round" opacity={out} />}
      <Tx p={[A[0] + 104, A[1] + 300]} size={62}>8cm</Tx>
      <Tx p={[(B[0] + E[0]) / 2 - 20, B[1] + 50]} size={62}>6cm</Tx>
      {f < so || f >= LOOP ? <Tx p={pt(7.6, 7.45)} size={54} fill="#a9c4f5">10cm</Tx> : null}
      {f >= so && f < LOOP + 7 && <Tx p={[(E[0] + C[0]) / 2 - 4, C[1] + 50]} size={62} fill="#ffb3a3" o={out} k={pop(f, so + 4, 8)}>{f < four ? "10−6" : "4cm"}</Tx>}
      {solved ? null : <Tx p={[C[0] + 66, C[1] - 1.5 * U]} size={120} fill={RED} stroke="#fff" sw={16} k={pulse}>？</Tx>}
      {solved && <Tx p={[C[0] + 96, C[1] - 1.5 * U]} size={64} fill={GOLD} k={pop(f, ans, 7)} o={out}>3cm</Tx>}
      {([["A", A, -34, -28], ["B", B, -36, 34], ["C", C, 40, 36], ["F", F, 40, -34], ["E", E, 0, 50]] as [string, P, number, number][]).map(([n, p, dx, dy]) => <Tx key={n} p={[p[0] + dx, p[1] + dy]} size={46} fill="#dbe7ff">{n}</Tx>)}
      {f >= so && f < LOOP + 7 && <g opacity={out}>
        <Curve p={pt(0.3, 3.1)} c={pt(5.6, 5.4)} q={pt(8, 0.35)} at={half1} /><Curve p={pt(2.9, -1.15)} c={pt(9.4, -2.9)} q={pt(9.75, 0.25)} at={half2} />
        {f < cta && <Tx p={pt(5.9, 4.85)} size={60} fill={YEL} k={pop(f, half1 + 6, 7)}>ちょうど半分！</Tx>}{f >= half2 && f < cta && <Tx p={pt(2.2, -2.05)} size={52} fill={YEL} k={pop(f, half2 + 6, 7)}>これも半分</Tx>}
      </g>}
      {solved && <g opacity={out}><g transform={`translate(${pt(5.7, 6.5).join(" ")}) scale(${pop(f, ans, 7) * (1 + 0.02 * Math.sin(f / 4))})`}><rect x={-345} y={-76} width={690} height={152} rx={32} fill={INK} stroke={GOLD} strokeWidth={9} /><text y={40} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={112} fill={GOLD}>CF＝3cm！</text></g></g>}
    </g>
    {f >= mv + s(d(3) * 0.8) && f < so && <g><Tx p={[500, 1312]} size={70} fill={W} k={pop(f, mv + s(d(3) * 0.8), 8) * (f < sim + 40 ? 1 : 0)}><tspan fill="#8fc0ff">○</tspan>＋<tspan fill="#ffb3a3">×</tspan>＝90°</Tx>{f >= sim + 40 && <Tx p={[500, 1312]} size={78} fill={YEL} k={pop(f, sim + 40, 6)}>△ABE ∽ △ECF</Tx>}</g>}
    {f >= trap && f < mv && <Trap />}
  </svg>;
}
/** the slow way: x and three squares, stamped out of time */
function Trap() {
  const f = useCurrentFrame(), a = g(2), st = a + s(d(2) * 0.66), L = ["CF＝x とおくと", "x²＋4²＝(8−x)²", "x²＋16＝64−16x＋x²", "16x＝ …"];
  const k = f >= st && f < st + 8 ? Math.sin((f - st) * 2.6) * (8 - (f - st)) * 2.4 : 0;
  return <g transform={`translate(${470 + k} 868) scale(${0.85 + 0.15 * pop(f, a + 6, 9)})`} opacity={inn(f, a + 5, 4)}><g transform="rotate(-2)"><rect x={-385} y={-250} width={770} height={500} rx={20} fill="#fffaf0" stroke={INK} strokeWidth={8} />
    {L.map((t, i) => <text key={i} x={-335} y={-150 + i * 112} fontFamily={HANDF} fontWeight={600} fontSize={i === 1 ? 80 : 66} fill={i === 1 ? "#1b2f66" : "#4c5876"} opacity={inn(f, a + 10 + i * 14, 4)}>{t}</text>)}</g>
    {f >= st && <g transform={`rotate(-11) scale(${interpolate(f, [st, st + 5], [2.6, 1], clamp)})`}><rect x={-345} y={-92} width={690} height={184} rx={22} fill="rgba(255,255,255,0.9)" stroke={RED} strokeWidth={18} /><text y={46} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={126} fill={RED}>✕ 時間切れ</text></g>}</g>;
}

/* ---------- header (y 220–520), captions, call to action ---------- */
function Header() {
  const f = useCurrentFrame(), trap = g(2), mv = g(3), so = g(5), so2 = g(6), h1 = so + s(d(5) * 0.7), an = so2 + s(d(6) * 0.58), cta = g(7), hook = f < trap || f >= LOOP;
  const big = (t: string, c: string, size: number, at: number) => <div style={{ fontSize: size, color: c, transform: `scale(${at < 0 ? 1 : 0.7 + 0.3 * pop(f, at, 8)})` }}>{t}</div>;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 222, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontFamily: G, fontWeight: 700, lineHeight: 1.12, whiteSpace: "nowrap", textShadow: "0 6px 0 rgba(0,0,0,0.45)" }}>
    {hook && <><div style={{ background: "#e3202e", color: W, borderRadius: 60, padding: "13px 38px 11px", fontSize: 44, textShadow: "none" }}>四角形・折り返しの相似</div><div style={{ color: W, fontSize: 44 }}>入試<span style={{ color: YEL, fontSize: 60 }}>108</span>回中<span style={{ color: YEL, fontSize: 60 }}>48</span>回出題<span style={{ fontSize: 26, opacity: 0.85 }}>（当社分析）</span></div>{big("CFは何cm？", YEL, 142, -1)}</>}
    {f >= trap && f < mv && <><div style={{ color: W, fontSize: 60 }}>xとおいて、三平方？</div>{big("時間が溶ける！", "#ff8a92", 140, trap)}</>}
    {f >= mv && f < so && <><div style={{ background: GOLD, color: INK, borderRadius: 60, padding: "12px 44px 10px", fontSize: 58, textShadow: "none" }}>最初の一手</div>{big("90°のとなり", GOLD, 146, mv)}</>}
    {f >= so && f < h1 && <><div style={{ color: W, fontSize: 60 }}>残りの長さ EC</div>{big("10−6＝4", YEL, 140, so)}</>}
    {f >= h1 && f < so2 && <><div style={{ color: W, fontSize: 60 }}>8 → 4</div>{big("ちょうど半分！", YEL, 134, h1)}</>}
    {f >= so2 && f < cta && <><div style={{ color: W, fontSize: 60 }}>だから、6も半分</div>{big(f >= an ? "答えは 3cm！" : "6 → ？", f >= an ? GOLD : YEL, 140, f >= an ? an : so2)}</>}
    {f >= cta && f < LOOP && <>{big("3秒で見えた？", YEL, 134, cta)}<div style={{ display: "flex", gap: 22, transform: `scale(${pop(f, cta + 5, 8)})`, textShadow: "none" }}>{[["見えた", "○", "#1f7bff"], ["xでおいた", "×", "#e3202e"]].map(([t, m, c]) => <div key={t} style={{ background: W, color: INK, borderRadius: 60, padding: "12px 32px 10px", fontSize: 52, border: `7px solid ${c}`, display: "flex", alignItems: "center", gap: 14 }}>{t}<span style={{ color: c }}>→</span><span style={{ color: c, fontSize: 64, lineHeight: 0.9 }}>{m}</span></div>)}</div></>}
  </div>;
}
const CAP: [number, string][] = [[1, "この折り返し。3秒で解ける？"], [2, "xとおいて三平方…ってやると、\n本番で時間が溶ける。"], [3, "最初の一手は“90°のとなり”。"], [4, "折った90°をはさむ左右の三角形は、\n必ず相似！"], [5, "残りは10ひく6で4。\n8の、ちょうど半分。"], [6, "だから6も半分で、答えは3cm！"], [7, "見えた人は○、xでおいた人は×を\nコメントへ！"]];
function Caption() {
  const f = useCurrentFrame(), c = [...CAP].reverse().find(([n]) => f >= (n === 1 ? 0 : g(n)));
  if (!c || f >= LOOP) return <div style={capS}><span style={capI}>{CAP[0][1]}</span></div>;
  return <div style={capS}><span style={capI}>{c[1]}</span></div>;
}
const capS = { position: "absolute", left: 50, right: 110, top: 1376, height: 160, display: "flex", justifyContent: "center", alignItems: "flex-start" } as const;
const capI = { background: "rgba(4,10,24,0.82)", color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 48, lineHeight: 1.3, padding: "14px 30px 10px", borderRadius: 18, textAlign: "center", whiteSpace: "pre" } as const;
function LessonArrow() {
  const f = useCurrentFrame(), a = g(7) + 14;
  if (f < a || f >= LOOP) return null;
  const b = f < a + 24 ? Math.abs(Math.sin(((f - a) / 24) * Math.PI * 2)) * 16 : 0;
  return <div style={{ position: "absolute", left: 60, top: 1546, display: "flex", alignItems: "center", gap: 12, opacity: inn(f, a, 5) * 0.95, transform: `translate(${-b}px, ${b}px)` }}><svg width={58} height={58}><path d="M50 8 L12 46 M12 14 V46 H44" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg><span style={{ fontFamily: G, fontWeight: 700, fontSize: 38, color: W }}>本編解説</span></div>;
}
export function FoldShort() {
  useBookFonts();
  return <AbsoluteFill style={{ background: NAVY }}><Diagram /><Header /><Caption /><LessonArrow /></AbsoluteFill>;
}
