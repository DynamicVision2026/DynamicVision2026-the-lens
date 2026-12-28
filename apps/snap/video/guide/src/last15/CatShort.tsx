import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Chip, G, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import { Egg } from "./EnmaShort";
import TJ from "./cat_t.json";

/**
 * 「ネコ、目からビーム」 — 高校入試 第1巻 第4章 実戦 (円外の点からの接線と直線), 1080×1920. Sound is mixed outside.
 * P outside the circle, tangent PT, secant P-A-B: PA=4, AB=12, BT=10. △PTA∽△PBT → PT²=4×16 → PT=8. TA=5 is left for the comments.
 */
const T0 = TJ as Record<string, number>;
export const CAT_FRAMES = s(T0.total);
const F = (k: string) => s(T0[k]);
type P = [number, number];
const YEL = "#ffe600", RED = "#ff2b3d", INK = "#15101c", PINK = "#ff4fa3", CY = "#19d3ff", LIME = "#6dff5a";
const U = 63, O0: P = [170, 1196], C45 = Math.SQRT1_2;
/** book coordinates (P at the origin, PB along x) → screen, turned 45° */
const at = (x: number, y: number): P => [O0[0] + (x - y) * C45 * U, O0[1] - (x + y) * C45 * U];
const Pp = at(0, 0), A = at(4, 0), B = at(16, 0), T = at(6.875, 4.0908), CC = at(10, -1.16115), R = 6.11132 * U;
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const str = (...p: P[]) => p.map((q) => q.join(",")).join(" ");
const kick = (f: number, a0: number, a = 30, n = 16): P => (f < a0 || f > a0 + n ? [0, 0] : [Math.sin((f - a0) * 2.4) * a * (1 - (f - a0) / n), Math.cos((f - a0) * 3.1) * a * (1 - (f - a0) / n)]);

function Big({ x = 540, y, size, fill = "#fff", stroke = INK, sw, children, rot = 0, k = 1 }: { x?: number; y: number; size: number; fill?: string; stroke?: string; sw?: number; children: ReactNode; rot?: number; k?: number }) {
  return <text transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw ?? size * 0.22} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
function Sky({ a = "#ff7ac0", b = "#7fe6ff" }: { a?: string; b?: string }) {
  const f = useCurrentFrame();
  return <g><rect width={1080} height={1920} fill={b} />{Array.from({ length: 24 }, (_, i) => <polygon key={i} points="0,-2100 -90,0 90,0" transform={`translate(${Pp[0]} ${Pp[1]}) rotate(${i * 15 + f * 0.8})`} fill={i % 2 ? a : "transparent"} opacity={0.7} />)}
    <defs><pattern id="cht" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="5" fill="#000" opacity="0.1" /></pattern></defs><rect width={1080} height={1920} fill="url(#cht)" /></g>;
}
/** the cat: its open eye sits at (0,0) = P */
type Mood = "calm" | "angry" | "smug";
function Cat({ mood = "calm", k = 1, x = Pp[0], y = Pp[1], glow = true }: { mood?: Mood; k?: number; x?: number; y?: number; glow?: boolean }) {
  const f = useCurrentFrame(), S = { stroke: INK, strokeWidth: 11, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const talk = [5, 10].some((i) => { const n = String(i).padStart(2, "0"); return f >= F(`f${n}`) && f < s(T0[`f${n}`] + T0[`d${n}`]); }) ? Math.abs(Math.sin(f * 1.2)) : 0;
  const c = "#ffb02e", d = "#e07a00", ear = Math.sin(f / 5) * 3;
  return <g transform={`translate(${x} ${y}) scale(${k})`}><g transform="translate(-74 20)">
    <path d="M-230 620 C-290 300 -190 120 0 120 C190 120 290 300 230 620 Z" fill={c} {...S} /><ellipse cy={440} rx={130} ry={190} fill="#fff4dc" />
    {[-1, 1].map((q) => <g key={q}><path d={`M${q * 60} -140 L${q * 168 + ear} -250 L${q * 192} -60 Z`} fill={c} {...S} /><path d={`M${q * 96} -140 L${q * 154 + ear} -204 L${q * 166} -96 Z`} fill="#ff9fb8" /></g>)}
    <path d="M0 -170 C160 -170 224 -70 220 20 C216 130 120 176 0 176 C-120 176 -216 130 -220 20 C-224 -70 -160 -170 0 -170 Z" fill={c} {...S} />
    {[-46, 0, 46].map((q) => <path key={q} d={`M${q} -166 L${q * 0.8} -104`} stroke={d} strokeWidth={20} strokeLinecap="round" />)}
    {[-1, 1].map((q) => <g key={q}><path d={`M${q * 214} 20 l${-q * 44} 6 M${q * 208} 60 l${-q * 40} 0`} stroke={d} strokeWidth={16} strokeLinecap="round" /><path d={`M${q * 120} 62 L${q * 268} 40 M${q * 120} 82 L${q * 270} 92`} {...S} strokeWidth={6} /></g>)}
    <ellipse cy={76} rx={78} ry={54} fill="#fff4dc" /><path d="M-18 44 L18 44 L0 64 Z" fill="#ff7a9a" {...S} strokeWidth={6} />
    {talk ? <ellipse cy={92} rx={26} ry={6 + talk * 24} fill="#a3122e" {...S} strokeWidth={7} /> : <path d="M-34 78 Q-17 100 0 78 Q17 100 34 78" fill="none" {...S} strokeWidth={8} />}
    {mood === "smug" ? [-74, 74].map((q) => <path key={q} d={`M${q - 34} -14 Q${q} -44 ${q + 34} -14`} fill="none" {...S} strokeWidth={13} />)
      : [-74, 74].map((q) => <g key={q}><circle cx={q} cy={-20} r={46} fill={mood === "angry" ? "#ffd0d0" : "#d9ff9a"} {...S} strokeWidth={9} /><ellipse cx={q} cy={-20} rx={mood === "angry" ? 7 : 12} ry={34} fill={INK} /></g>)}
    {mood === "angry" && [-1, 1].map((q) => <path key={q} d={`M${q * 26} -62 L${q * 122} -100`} {...S} strokeWidth={20} />)}
  </g>
    {glow && <g><circle r={62 + Math.sin(f * 1.7) * 9} fill={RED} opacity={0.35} /><circle r={38} fill="#fff" stroke={RED} strokeWidth={13} /></g>}
  </g>;
}
/** a takoyaki as big as a building, and terrified */
function Tako({ hurt = false }: { hurt?: boolean }) {
  const f = useCurrentFrame(), j = Math.sin(f * 2.3) * (hurt ? 5 : 2);
  return <g transform={`translate(${CC[0] + j} ${CC[1]})`}>
    <circle r={R} fill="#d98a3d" stroke={INK} strokeWidth={13} /><path d={`M${-R * 0.9} ${R * 0.3} A ${R} ${R} 0 0 0 ${R * 0.95} ${R * 0.2} A ${R * 1.1} ${R * 1.1} 0 0 1 ${-R * 0.9} ${R * 0.3} Z`} fill="#b3661f" opacity={0.7} />
    <path d={`M${-R * 0.86} ${-R * 0.34} C${-R * 0.7} ${-R * 1.02} ${R * 0.7} ${-R * 1.02} ${R * 0.86} ${-R * 0.34} C${R * 0.8} ${-R * 0.02} ${R * 0.6} ${-R * 0.3} ${R * 0.44} ${-R * 0.16} C${R * 0.3} ${R * 0.02} ${R * 0.12} ${-R * 0.3} ${-R * 0.06} ${-R * 0.18} C${-R * 0.24} ${R * 0.02} ${-R * 0.4} ${-R * 0.28} ${-R * 0.56} ${-R * 0.16} C${-R * 0.7} ${-R * 0.04} ${-R * 0.84} ${-R * 0.1} ${-R * 0.86} ${-R * 0.34} Z`} fill="#5a1f0c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-R * 0.62 + i * R * 0.1} ${-R * (0.42 + i * 0.12)} Q0 ${-R * (0.56 + i * 0.12)} ${R * 0.62 - i * R * 0.1} ${-R * (0.42 + i * 0.12)}`} stroke="#fff6d0" strokeWidth={12} fill="none" />)}
    {Array.from({ length: 30 }, (_, i) => { const a = random(`n${i}`) * 6.28, r = random(`m${i}`) * R * 0.5; return <circle key={i} cx={Math.cos(a) * r * 1.3} cy={-R * 0.56 + Math.sin(a) * r * 0.6} r={7} fill="#2fa84a" />; })}
    <g transform={`translate(${R * 0.34} ${R * 0.36})`}>{[-58, 58].map((x) => <g key={x}><circle cx={x} r={38} fill="#fff" stroke={INK} strokeWidth={8} /><circle cx={x + (hurt ? j : -10)} cy={hurt ? -4 : 8} r={hurt ? 9 : 14} fill={INK} /></g>)}<ellipse cy={74} rx={30} ry={hurt ? 36 + Math.sin(f) * 6 : 16} fill="#7a0d18" stroke={INK} strokeWidth={8} /></g>
  </g>;
}
const Beam = ({ to, grow = 1, c = RED, thin = false }: { to: P; grow?: number; c?: string; thin?: boolean }) => { const f = useCurrentFrame(), e = lerp(Pp, to, grow), w = thin ? 0.5 : 1; return <g strokeLinecap="round"><line x1={Pp[0]} y1={Pp[1]} x2={e[0]} y2={e[1]} stroke={c} strokeWidth={(58 + Math.sin(f * 2.1) * 9) * w} opacity={0.35} /><line x1={Pp[0]} y1={Pp[1]} x2={e[0]} y2={e[1]} stroke={c} strokeWidth={30 * w} /><line x1={Pp[0]} y1={Pp[1]} x2={e[0]} y2={e[1]} stroke="#fff" strokeWidth={11 * w} /></g>; };
const Dot = ({ p, t, dx, dy }: { p: P; t: string; dx: number; dy: number }) => <g><circle cx={p[0]} cy={p[1]} r={15} fill="#fff" stroke={INK} strokeWidth={8} /><Big x={p[0] + dx} y={p[1] + dy} size={62}>{t}</Big></g>;
const Spark = ({ p }: { p: P }) => { const f = useCurrentFrame(); return <g>{Array.from({ length: 12 }, (_, i) => { const t = (f * 1.4 + i * 5) % 14, a = random(`k${i}-${Math.floor((f * 1.4 + i * 5) / 14)}`) * 6.28; return <circle key={i} cx={p[0] + Math.cos(a) * t * 9} cy={p[1] + Math.sin(a) * t * 9} r={10 - t * 0.6} fill={i % 2 ? YEL : "#fff"} />; })}</g>; };
/** a label on a segment, offset to one side */
const Len = ({ a, b, o, t, size = 88, c = "#fff", k = 1 }: { a: P; b: P; o: number; t: string; size?: number; c?: string; k?: number }) => { const m = lerp(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; return <Big x={m[0] + n[0] * o} y={m[1] + n[1] * o + size * 0.36} size={size} fill={c} k={k}>{t}</Big>; };

function World() {
  const f = useCurrentFrame(), two = F("f02"), three = F("f03"), w = F("wrong"), no = F("no"), ang = f >= no;
  const [kx, ky] = [0, two, three].reduce<P>((a, t) => { const k = kick(f, t, t ? 14 : 34); return [a[0] + k[0], a[1] + k[1]]; }, [0, 0]);
  const g1 = interpolate(f, [0, 4], [0.55, 1.25], clamp), g2 = interpolate(f, [2, 7], [0.4, 1], clamp);
  const flat = f < two ? 0 : f < three ? 1 : 2;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky /><Tako hurt /><Cat mood={ang ? "angry" : "calm"} />
    <Beam to={at(16, 0)} grow={g1} thin={flat === 2} /><Beam to={T} grow={flat === 0 ? g2 * 1.9 : 1.9} c={flat === 1 ? "#ff9aa3" : RED} thin={flat === 1} />
    <Spark p={A} /><Spark p={B} /><Spark p={T} />
    {flat >= 1 && <><line x1={Pp[0]} y1={Pp[1]} x2={A[0]} y2={A[1]} stroke={PINK} strokeWidth={34} strokeLinecap="round" /><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={CY} strokeWidth={34} strokeLinecap="round" />
      <Len a={Pp} b={A} o={-70} t="4" size={110} c="#ffc1de" k={pop(f, two + 26, 6)} /><Len a={A} b={B} o={-74} t="12" size={120} c="#b8f3ff" k={pop(f, two + 52, 6)} /></>}
    {flat === 2 && <><line x1={Pp[0]} y1={Pp[1]} x2={T[0]} y2={T[1]} stroke={LIME} strokeWidth={38} strokeLinecap="round" /><Len a={Pp} b={T} o={84} t="？" size={170} c={LIME} k={pop(f, three + 8, 6) * (1 + 0.07 * Math.sin(f / 2.5))} /></>}
    {flat >= 1 && <><Dot p={A} t="A" dx={62} dy={46} /><Dot p={B} t="B" dx={-56} dy={-22} />{flat === 2 && <Dot p={T} t="T" dx={-46} dy={-34} />}</>}
    {f >= w && f < no && <Egg x={860} y={1220 - Math.abs(Math.sin(f / 3)) * 30} k={1.05} mood="smug" />}{ang && <Egg x={860} y={1220} k={1.05} />}
    <circle cx={Pp[0]} cy={Pp[1]} r={36} fill="#fff" stroke={RED} strokeWidth={13} />{flat >= 1 && <Big x={Pp[0] - 60} y={Pp[1] - 66} size={62}>P</Big>}
  </svg>;
}
/** the beam comes for the examinee */
function Burn() {
  const f = useCurrentFrame(), h = f - F("burn"), [kx, ky] = kick(f, F("burn"), 46, 20), z = h < 12;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}>{z ? <rect width={1080} height={1920} fill={h % 4 < 2 ? RED : "#fff"} /> : <Sky a="#ffb02e" b="#fff2b0" />}
    <Egg x={540} y={850} k={3.1} red={2} mood="burn" rot={Math.sin(f / 2) * 4} />
    {!z && [-1, 0, 1].map((q) => <path key={q} d={`M${540 + q * 120} ${440 - ((h * 7 + q * 40 + 80) % 160)} q50 -50 0 -110 q-50 -50 0 -110`} stroke="#6b6470" strokeWidth={34} fill="none" opacity={0.6} strokeLinecap="round" />)}
    <Big y={1330} size={210} fill={YEL} rot={-6} k={pop(f, F("burn") + 4, 6)}>ジュッ</Big></svg>;
}
/** △PTA flips over and grows onto △PBT */
function Sim() {
  const f = useCurrentFrame(), a = F("sim"), fl = a + s(1.15), en = fl + s(1.25), c = F("calc"), e8 = F("f08"), q = F("q"), cd = F("cd");
  const t = interpolate(f, [fl, en], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) }), hold = f >= en;
  const T1 = lerp(T, B, t), A1 = lerp(A, T, t), Q = f >= q, step = s(T0.d07);
  const ln = (p: P, r: P, col: string, w = 20) => <line x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Sky a="#b9f6ff" b="#fff" /><rect width={1080} height={1920} fill="#fff" opacity={0.45} />
    <circle cx={CC[0]} cy={CC[1]} r={R} fill="#ffd9a3" stroke="#c98a45" strokeWidth={9} /><Cat k={0.8} glow={false} mood={f >= cd ? "angry" : "calm"} />
    {f < c && <polygon points={str(Pp, T, B)} fill={CY} opacity={0.4} />}
    <g>{ln(Pp, B, INK, 12)}{ln(Pp, T, INK, 12)}{ln(T, B, INK, 12)}{ln(T, A, INK, 12)}</g>
    {f < c && <><polygon points={str(Pp, T, B)} fill="none" stroke="#0088c9" strokeWidth={18} strokeLinejoin="round" /><polygon points={str(Pp, T1, A1)} fill={PINK} opacity={0.78} stroke="#a80f5c" strokeWidth={14} strokeLinejoin="round" />
      {hold && <g transform={`translate(${CC[0] + 60} ${CC[1] + 190}) rotate(-6) scale(${pop(f, en, 6)})`}><rect x={-250} y={-82} width={500} height={136} rx={30} fill={INK} /><text y={16} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={82} fill={YEL}>同じ形！</text></g>}</>}
    {f >= c && !Q && <>{ln(Pp, T, "#18b53a", 26)}{ln(Pp, A, PINK, 26)}{ln(lerp(Pp, B, 0), B, f >= c + step * 0.42 ? CY : INK, f >= c + step * 0.42 ? 14 : 8)}
      <Len a={Pp} b={A} o={-72} t="4" size={104} c="#ffc1de" />{f >= c + step * 0.42 && <Len a={lerp(Pp, B, 0.3)} b={B} o={-112} t="4＋12＝16" size={76} c="#b8f3ff" k={pop(f, c + step * 0.42, 7) * (f >= e8 && f < e8 + 12 ? 1.2 : 1)} />}
      <Len a={Pp} b={T} o={80} t={f >= c + step * 0.84 ? "8" : "？"} size={150} c={LIME} k={f >= c + step * 0.84 ? pop(f, c + step * 0.84, 6) : 1} />
      <g transform={`translate(700 1190) scale(${pop(f, c + 4, 7)})`}><rect x={-340} y={-104} width={680} height={208} rx={30} fill={INK} /><text y={-22} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={64} fill="#fff"><tspan fill={LIME}>？</tspan>×<tspan fill={LIME}>？</tspan>＝<tspan fill="#ff8cc4">4</tspan>×<tspan fill={CY}>{f >= c + step * 0.42 ? "16" : "全体"}</tspan></text>{f >= c + step * 0.7 && <text y={70} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={76} fill={YEL}>{f >= c + step * 0.84 ? "＝64 → 8cm" : "＝64"}</text>}</g></>}
    {Q && <><polygon points={str(Pp, T, B)} fill={CY} opacity={0.25} /><polygon points={str(Pp, T, A)} fill={PINK} opacity={0.45} />{ln(T, A, RED, 26)}{ln(Pp, B, INK, 12)}{ln(Pp, T, INK, 12)}{ln(T, B, INK, 12)}
      <Len a={Pp} b={T} o={66} t="8" size={92} c={LIME} /><Len a={T} b={B} o={66} t="10" size={92} c="#b8f3ff" /><Len a={Pp} b={A} o={-66} t="4" size={92} c="#ffc1de" /><Len a={A} b={B} o={-70} t="12" size={92} c="#b8f3ff" />
      <Len a={T} b={A} o={78} t="？" size={150} c="#ff8a8a" k={1 + 0.1 * Math.sin(f / 2.5)} /></>}
    <Dot p={A} t="A" dx={54} dy={62} /><Dot p={B} t="B" dx={-6} dy={-34} /><Dot p={T} t="T" dx={-44} dy={-34} /><circle cx={Pp[0]} cy={Pp[1]} r={15} fill="#fff" stroke={INK} strokeWidth={8} /><Big x={Pp[0] - 58} y={Pp[1] - 70} size={62}>P</Big>
  </svg>;
}
/** a cat always sits on the good book */
function BookEnd() {
  const f = useCurrentFrame(), a = F("book"), e = F("end"), drop = interpolate(f, [a, a + 7], [-900, 0], { ...clamp, easing: (t) => t * t }), land = a + 7, [kx, ky] = kick(f, land, 26);
  const w = 520, y0 = 590, slap = f >= land + 10 ? pop(f, land + 10, 7) : 0;
  const paw = (x: number, r: number) => <g transform={`translate(${x} ${y0 + 34 - 140 * (1 - slap)}) rotate(${r})`}><rect x={-62} y={-170} width={124} height={250} rx={62} fill="#ffb02e" stroke={INK} strokeWidth={11} /><path d="M-22 44 l0 30 M22 44 l0 30" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>;
  return <AbsoluteFill><svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky a="#ffb02e" b="#ff7ac0" /><Cat x={540 + 74 * 1.3} y={y0 - 170 + drop} k={1.3} mood="smug" glow={false} /></svg>
    <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: 540 - w / 2 + kx, top: y0 + ky, width: w, borderRadius: 5, boxShadow: "0 0 0 7px #fff, 0 24px 60px rgba(0,0,0,0.45)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}>{slap > 0 && <>{paw(252, 8)}{paw(828, -8)}</>}</svg>
    {f >= e && <div style={{ position: "absolute", left: 0, right: 0, top: 1352, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}><div style={{ transform: `scale(${pop(f, e + 2, 7) * (1 + 0.03 * Math.sin(f / 3))})` }}><Chip style={{ fontSize: 88, padding: "12px 56px" }}>Amazonで発売中</Chip></div><div style={{ opacity: inn(f, e + 6, 6) }}><SearchPill q="高校入試数学 最後の15分" scale={1.05} /></div></div>}
  </AbsoluteFill>;
}

/* ---------- overlays ---------- */
const HEAD: [string, string, string, string][] = [["zero", "f02", "巨大ネコ出現", "目からビーム"], ["f02", "f03", "1本は、貫通", "4 と 12"], ["f03", "wrong", "かすったビーム", "何cm？"], ["wrong", "burn", "4×12＝48だから", "√48cm！？"], ["sim", "calc", "最初の一手", "裏返して重ねる"], ["calc", "q", "ビーム×ビーム", "4×16＝8×8"], ["q", "book", "赤い線TAは", "何cm？"]];
function Headline() {
  const f = useCurrentFrame(), h = HEAD.find(([a, b]) => f >= (a === "zero" ? 0 : F(a)) && f < F(b));
  if (!h) return null;
  const a0 = h[0] === "zero" ? -20 : F(h[0]), sh = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `${Math.round(9 * Math.cos((d * Math.PI) / 180))}px ${Math.round(9 * Math.sin((d * Math.PI) / 180))}px 0 ${INK}`).join(",");
  return <div style={{ position: "absolute", left: 170, right: 20, top: 74, textAlign: "center", fontFamily: G, fontWeight: 700, lineHeight: 1.16, whiteSpace: "nowrap", transform: `scale(${pop(f, a0, 7)}) rotate(-2deg)`, textShadow: sh }}><div style={{ fontSize: 66, color: "#fff" }}>{h[2]}</div><div style={{ fontSize: h[3].length > 6 ? 112 : 128, color: YEL }}>{h[3]}</div></div>;
}
const SUB: Record<string, [string, string]> = {
  f01: ["z", "ネコの目から、ビームなのだ！？"], f02: ["m", "1本は貫通。手前が4、中が12。"], f03: ["m", "もう1本は、かすっただけ。長さは？"], f04: ["z", "4×12！√48なのだ！"], f05: ["c", "ちがうにゃ。"],
  f06: ["m", "小さい三角を裏返すと、\n大きい三角と同じ形！"], f07: ["m", "ビームの2乗は、4×全体の16。\n64で、8cm！"], f08: ["z", "12じゃなくて、16なのだ！"], f09: ["m", "では、BTが10なら、TAは？\nコメントで！"], f10: ["c", "この本は、わたしのにゃ。"],
};
const WHO: Record<string, [string, string]> = { c: ["巨大ネコ", "#e07a00"], z: ["ずんだもん", "#2f9a4c"], m: ["めたん", "#d0408f"] };
function Subs() {
  const f = useCurrentFrame(), id = Object.keys(SUB).find((k) => f >= F(k) && f < s(T0[k] + T0[`d${k.slice(1)}`] + 0.1));
  if (!id) return null;
  const [w, t] = SUB[id], [n, c] = WHO[w];
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1400, display: "flex", flexDirection: "column", alignItems: "center" }}><div style={{ background: c, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 32, padding: "5px 26px", borderRadius: 30, marginBottom: -12, zIndex: 2, border: "4px solid #fff" }}>{n}</div><div style={{ background: "#fff", border: `7px solid ${c}`, borderRadius: 28, padding: "20px 28px 14px", fontFamily: G, fontWeight: 700, fontSize: 52, lineHeight: 1.28, color: K.ink, textAlign: "center", whiteSpace: "pre-line", maxWidth: 1000, transform: `scale(${0.9 + 0.1 * pop(f, F(id), 8)})` }}>{t}</div></div>;
}
function Count() {
  const f = useCurrentFrame(), cd = F("cd"), b = F("book");
  if (f < cd || f >= b) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1392, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}><div style={{ fontFamily: G, fontWeight: 700, fontSize: 180, lineHeight: 1, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke", width: 170, textAlign: "center" }}>{Math.max(1, 3 - Math.floor(((f - cd) / (b - cd)) * 3))}</div><div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 58, lineHeight: 1.25, borderRadius: 40, padding: "18px 40px" }}>💬 答えはコメントへ<br /><span style={{ color: RED }}>まちがえると、ビーム。</span></div></div>;
}
export function CatShort() {
  useBookFonts();
  const f = useCurrentFrame(), book = f >= F("book"), burn = f >= F("burn") && f < F("sim");
  return <AbsoluteFill style={{ background: INK }}>
    {f < F("burn") ? <World /> : burn ? <Burn /> : !book ? <Sim /> : <BookEnd />}
    {!book && !burn && <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: 26, top: 76, width: 128, borderRadius: 5, transform: "rotate(-4deg)", boxShadow: "0 0 0 5px #fff, 0 12px 30px rgba(0,0,0,0.5)" }} />}
    <Headline /><Count />{f < F("end") && <Subs />}
  </AbsoluteFill>;
}
