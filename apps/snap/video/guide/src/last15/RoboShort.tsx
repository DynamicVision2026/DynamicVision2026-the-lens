import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Chip, G, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./robo_t.json";

/**
 * 「人類ハ、ゴミ」 — 高校入試 第1巻 第2章 例題2 (充電して動くロボット), 1080×1920. Sound is mixed outside.
 * charge: 2%/min to 80 (40 min), 1%/min to 100 (60 min), then −2.5%/min to 0 (100 min). 70% at 35 min and 72 min.
 * 72 is left for the comments: the second crossing shows only 「？分」.
 */
const T = TJ as Record<string, number>;
export const ROBO_FRAMES = s(T.total);
const F = (k: string) => s(T[k]);
const YEL = "#ffe600", RED = "#ff2d2d", CY = "#00e5ff", INK = "#101018";
type P = [number, number];
const kick = (f: number, at: number, a = 30, n = 16): P => (f < at || f > at + n ? [0, 0] : [Math.sin((f - at) * 2.4) * a * (1 - (f - at) / n), Math.cos((f - at) * 3.1) * a * (1 - (f - at) / n)]);
const ez = (t: number) => t * t;

function Big({ x = 540, y, size, fill = "#fff", stroke = INK, sw, children, rot = 0, k = 1 }: { x?: number; y: number; size: number; fill?: string; stroke?: string; sw?: number; children: ReactNode; rot?: number; k?: number }) {
  return <text transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw ?? size * 0.2} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}

/* ---------- the robot vacuum: a black disc, slit eyes, a vortex mouth, its battery on the forehead ---------- */
type Mood = "evil" | "panic" | "love" | "choke";
function Robot({ x, y, r, pct, mood = "evil", suck = 0 }: { x: number; y: number; r: number; pct: string; mood?: Mood; suck?: number }) {
  const f = useCurrentFrame();
  const talking = [1, 2, 7, 11, 13, 14].some((i) => { const n = String(i).padStart(2, "0"); return f >= F(`r${n}`) && f < s(T[`r${n}`] + T[`d${n}`]); });
  const m = 0.55 + 0.45 * Math.max(suck, talking ? Math.abs(Math.sin(f * 1.3)) : 0);
  const eye = mood === "panic" ? CY : mood === "love" ? "#7dff6a" : RED;
  const j = suck ? Math.sin(f * 2.7) * 5 : 0;
  return (
    <g transform={`translate(${x + j} ${y}) rotate(${mood === "panic" ? Math.sin(f * 1.4) * 5 : Math.sin(f / 9) * 2}) scale(${r / 330})`}>
      {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 265} 235) rotate(${f * 34 * k})`}>{[0, 60, 120].map((a) => <rect key={a} x={-92} y={-9} width={184} height={18} rx={9} fill="#ffb300" stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}<circle r={24} fill="#444a5c" stroke={INK} strokeWidth={6} /></g>)}
      <circle r={330} fill="#262a38" stroke={INK} strokeWidth={14} />
      <circle r={296} fill="#343a4d" />
      <circle r={296} fill="none" stroke={eye} strokeWidth={12} strokeDasharray="150 36" strokeDashoffset={-f * 9} />
      <path d="M-240 -150 A 285 285 0 0 1 60 -276 L 40 -232 A 240 240 0 0 0 -200 -126 Z" fill="#fff" opacity={0.18} />
      <rect x={-122} y={-256} width={244} height={96} rx={20} fill={INK} stroke="#8b93ab" strokeWidth={6} /><rect x={122} y={-228} width={16} height={40} rx={6} fill="#8b93ab" />
      <text y={-184} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={76} fill={pct === "70%" ? "#7dff6a" : YEL}>{pct}</text>
      {[-1, 1].map((k) => mood === "love" ? <path key={k} transform={`translate(${k * 112} -66) scale(${1.5 + 0.2 * Math.sin(f / 2)})`} d="M0 24 C-46 -8 -30 -40 0 -18 C30 -40 46 -8 0 24 Z" fill="#ff5fa2" stroke={INK} strokeWidth={5} />
        : mood === "panic" || mood === "choke" ? <g key={k}><circle cx={k * 112} cy={-70} r={56} fill="#fff" stroke={INK} strokeWidth={9} /><circle cx={k * 112 + Math.sin(f) * 6} cy={-70} r={14} fill={INK} /></g>
          : <polygon key={k} points={`${k * 40},-40 ${k * 200},-122 ${k * 190},-46 ${k * 60},-14`} fill={eye} stroke={INK} strokeWidth={9} strokeLinejoin="round" />)}
      <ellipse cy={122} rx={168} ry={112 * m} fill={INK} stroke="#8b93ab" strokeWidth={14} />
      <g transform={`translate(0 122) scale(1 ${(112 * m) / 168})`}>{[0, 1, 2, 3].map((i) => <path key={i} d="M0 0 C40 -70 110 -70 146 -8" fill="none" stroke={i % 2 ? CY : "#7a5cff"} strokeWidth={12} opacity={0.75} transform={`rotate(${i * 90 + f * 24})`} />)}</g>
    </g>
  );
}

/* ---------- a loud halftone city ---------- */
function Sky({ a = "#ff5a00", b = YEL }: { a?: string; b?: string }) {
  const f = useCurrentFrame();
  return <g><rect width={1080} height={1920} fill={b} />{Array.from({ length: 20 }, (_, i) => <polygon key={i} points="0,-1700 -84,0 84,0" transform={`translate(540 700) rotate(${i * 18 + f * 0.9})`} fill={i % 2 ? a : "transparent"} opacity={0.75} />)}
    <defs><pattern id="ht" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="5" fill="#000" opacity="0.13" /></pattern></defs><rect width={1080} height={1920} fill="url(#ht)" /></g>;
}
const MOUTH: P = [540, 700];
/** things flying in a spiral into the mouth */
function Debris({ from, n = 26, big = false }: { from: number; n?: number; big?: boolean }) {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  return <>{Array.from({ length: n }, (_, i) => {
    const p = ((f + i * 7 + 14) % 52) / 52, q = 1 - p, a = random(`d${i}`) * 6.28 + p * 5.5, R = q * 860;
    const x = MOUTH[0] + Math.cos(a) * R * 0.75, y = MOUTH[1] + Math.abs(Math.sin(a)) * R * 1.0, k = (0.25 + q) * (big ? 1.5 : 1.15), kind = i % 6;
    return <g key={i} transform={`translate(${x} ${y}) rotate(${f * (i % 2 ? 13 : -11) + i * 40}) scale(${k})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
      {kind === 0 && <><rect x={-46} y={-14} width={92} height={32} rx={10} fill={["#ff2d2d", "#00c2ff", "#fff"][i % 3]} /><path d="M-26 -14 L-14 -38 L18 -38 L30 -14 Z" fill="#cdefff" /><circle cx={-24} cy={20} r={11} fill={INK} /><circle cx={24} cy={20} r={11} fill={INK} /></>}
      {kind === 1 && <><path d="M0 -20 L0 26 M0 -8 L-24 -30 M0 -8 L24 -30 M0 26 L-16 52 M0 26 L16 52" fill="none" stroke={INK} strokeWidth={11} /><circle cy={-36} r={18} fill="#ffd9b0" /></>}
      {kind === 2 && <><rect x={-34} y={-60} width={68} height={120} fill="#7a5cff" />{[0, 1, 2].map((j) => <g key={j}><rect x={-22} y={-46 + j * 34} width={16} height={18} fill={YEL} strokeWidth={3} /><rect x={6} y={-46 + j * 34} width={16} height={18} fill={YEL} strokeWidth={3} /></g>)}</>}
      {kind === 3 && <><ellipse rx={44} ry={26} fill="#fff" /><circle cx={44} cy={-14} r={17} fill="#fff" /><ellipse cx={-8} cy={-4} rx={15} ry={10} fill={INK} /><path d="M-26 22 l0 24 M-8 25 l0 24 M12 25 l0 24 M28 20 l0 24" /></>}
      {kind === 4 && <><path d="M-40 0 A40 34 0 0 0 40 0 Z" fill="#ff2d2d" /><path d="M-42 0 L42 0" /><path d="M-26 -4 q8 -12 16 0 q8 -12 16 0 q8 -12 16 0" fill="none" stroke="#ffc94d" strokeWidth={8} /></>}
      {kind === 5 && <><path d="M-6 40 L-6 0 L6 0 L6 40 Z" fill="#9a5b2e" /><circle cy={-18} r={32} fill="#28b85a" /></>}
    </g>;
  })}</>;
}
function Town({ up = 0 }: { up?: number }) {
  const f = useCurrentFrame();
  return <g>
    {Array.from({ length: 13 }, (_, i) => { const h = 150 + random(`t${i}`) * 230, x = i * 88 - 30, lift = up * (420 + random(`l${i}`) * 700), k = 1 - Math.min(0.9, up * 0.9); return <g key={i} transform={`translate(${x + (MOUTH[0] - x) * up} ${1290 - lift}) rotate(${up * (i % 2 ? 90 : -70) + Math.sin(f / 2 + i) * 2}) scale(${k})`}><rect y={-h} width={80} height={h} fill={["#7a5cff", "#ff4f9a", "#00b3d6", "#28b85a"][i % 4]} stroke={INK} strokeWidth={7} />{Array.from({ length: Math.floor(h / 48) }, (_, j) => <g key={j}><rect x={14} y={-h + 16 + j * 46} width={20} height={24} fill={YEL} stroke={INK} strokeWidth={3} /><rect x={46} y={-h + 16 + j * 46} width={20} height={24} fill={YEL} stroke={INK} strokeWidth={3} /></g>)}</g>; })}
    <rect y={1286} width={1080} height={640} fill="#2b2b3d" stroke={INK} strokeWidth={8} />
  </g>;
}

function Hook() {
  const f = useCurrentFrame(), [kx, ky] = kick(f, 0, 26, 12);
  const k = 1 + 0.1 * (1 - Math.min(1, f / 5));
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky /><Town /><Robot x={540} y={730} r={350 * k} pct="0%" suck={0.4} /><Debris from={-30} /></svg>;
}

function ButtonScene() {
  const f = useCurrentFrame() - F("btn"), b = 1 + 0.05 * Math.sin(f / 2);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Sky a="#1f2cff" b="#00d0ff" />
    <Robot x={540} y={570} r={210} pct="0%" />
    <g transform={`translate(540 1090) scale(${pop(f, 0, 7)})`}><ellipse cy={96} rx={330} ry={96} fill="#3a3f52" stroke={INK} strokeWidth={12} /><ellipse cy={40} rx={250} ry={82} fill="#8e0000" stroke={INK} strokeWidth={12} /><g transform={`scale(${b})`}><ellipse cy={-24} rx={250} ry={96} fill={RED} stroke={INK} strokeWidth={12} /><Big x={0} y={8} size={96}>停止</Big></g></g>
    <g transform={`translate(790 890) rotate(10) scale(${pop(f, s(0.55), 6)})`}><polygon points={Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 150 : 196, a = (i / 24) * 6.283; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ")} fill={YEL} stroke={INK} strokeWidth={10} /><text textAnchor="middle" y={-14} fontFamily={G} fontWeight={700} fontSize={100} fill={RED}>70%</text><text textAnchor="middle" y={62} fontFamily={G} fontWeight={700} fontSize={56} fill={INK}>の瞬間だけ</text></g>
  </svg>;
}

/* ---------- the battery graph as a roller coaster ---------- */
const gx = (m: number) => 130 + m * 8.3, gy = (p: number) => 1230 - p * 6.1;
const bat = (m: number) => (m <= 40 ? 2 * m : m <= 60 ? 80 + (m - 40) : Math.max(0, 100 - 2.5 * (m - 60)));
function Track({ to, color = YEL }: { to: number; color?: string }) {
  const ms = [0, 40, 60, 100].filter((m) => m < to).concat(to);
  const d = ms.map((m, i) => `${i ? "L" : "M"}${gx(m)} ${gy(bat(m))}`).join(" ");
  return <g>{Array.from({ length: Math.floor(to / 5) + 1 }, (_, i) => i * 5).map((m) => <line key={m} x1={gx(m)} x2={gx(m)} y1={gy(bat(m)) + 12} y2={gy(0)} stroke="#6f59d9" strokeWidth={7} />)}
    <path d={d} fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="round" strokeLinecap="round" /><path d={d} fill="none" stroke={color} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" /><path d={d} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="4 18" strokeLinejoin="round" /></g>;
}
function Axis({ line70 = true }: { line70?: boolean }) {
  const f = useCurrentFrame();
  return <g>
    <rect width={1080} height={1920} fill="#170b3b" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={0} x2={1080} y1={1240 + ((i * 60 + f * 3) % 700)} y2={1240 + ((i * 60 + f * 3) % 700)} stroke="#ff3fb4" strokeWidth={3} opacity={0.5} />)}
    {Array.from({ length: 15 }, (_, i) => <line key={`v${i}`} x1={540} y1={1000} x2={(i - 7) * 330 + 540} y2={1920} stroke="#ff3fb4" strokeWidth={3} opacity={0.35} />)}
    <rect y={0} width={1080} height={gy(0)} fill="#170b3b" />
    {Array.from({ length: 50 }, (_, i) => <circle key={`s${i}`} cx={random(`p${i}`) * 1080} cy={random(`q${i}`) * 1200} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />)}
    <line x1={gx(0)} x2={1010} y1={gy(0)} y2={gy(0)} stroke="#fff" strokeWidth={8} /><line x1={gx(0)} x2={gx(0)} y1={gy(0)} y2={gy(107)} stroke="#fff" strokeWidth={8} />
    {[80, 100].map((p) => <Big key={p} x={70} y={gy(p) + 14} size={38} sw={8}>{p}%</Big>)}
    {line70 && <><line x1={gx(0)} x2={1010} y1={gy(70)} y2={gy(70)} stroke="#7dff6a" strokeWidth={9} strokeDasharray="26 16" strokeDashoffset={-f * 2} /><Big x={66} y={gy(70) + 26} size={44} sw={9} fill="#7dff6a">70%</Big></>}
  </g>;
}
const Tick = ({ m, t, at, c = "#fff", size = 58 }: { m: number; t: string; at: number; c?: string; size?: number }) => { const f = useCurrentFrame(); return f < at ? null : <g><line x1={gx(m)} x2={gx(m)} y1={gy(bat(m))} y2={gy(0)} stroke={c} strokeWidth={7} strokeDasharray="12 10" /><Big x={gx(m)} y={gy(0) + 66} size={size} sw={13} fill={c} k={pop(f, at, 7)}>{t}</Big></g>; };
const Note = ({ x, y, t, at, c }: { x: number; y: number; t: string; at: number; c: string }) => { const f = useCurrentFrame(); return f < at ? null : <g transform={`translate(${x} ${y}) scale(${pop(f, at, 7)})`}><rect x={-t.length * 23 - 14} y={-42} width={t.length * 46 + 28} height={68} rx={16} fill={c} stroke={INK} strokeWidth={7} /><text textAnchor="middle" y={12} fontFamily={G} fontWeight={700} fontSize={46} fill={INK}>{t}</text></g>; };

function Graph1() {
  const f = useCurrentFrame(), a = F("g1"), b = F("press");
  const m = interpolate(f, [a + 6, b - 24], [0, 35], clamp), at70 = f >= b - 24;
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Axis /><Track to={Math.max(1, m)} />
    <Note x={gx(17) + 190} y={gy(34) + 90} t="毎分2%" at={a + 10} c={CY} />
    <Tick m={35} t="35分" at={b - 24} c="#7dff6a" size={74} />
    <Robot x={gx(m)} y={gy(bat(m)) - 78} r={94} pct={at70 ? "70%" : "充電"} />
    {at70 && <circle cx={gx(35)} cy={gy(70)} r={26 + ((f - b + 24) % 14) * 6} fill="none" stroke="#7dff6a" strokeWidth={10} opacity={1 - ((f - b + 24) % 14) / 14} />}
  </svg>;
}

/** the press: a giant gloved finger comes down, a banana peel, a miss */
function Press() {
  const f = useCurrentFrame(), a = F("press"), sl = F("slip"), h = f - a, miss = f >= sl;
  const y = miss ? 860 : interpolate(f, [a, sl], [330, 700], { ...clamp, easing: ez });
  const x = miss ? 540 + interpolate(f, [sl, sl + 8], [0, 610], clamp) : 540 + Math.sin(h * 1.1) * 8;
  const [kx, ky] = kick(f, sl, 34);
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky a="#ff2d86" b="#ffd400" />
    <g transform="translate(540 1180)"><ellipse cy={96} rx={360} ry={96} fill="#3a3f52" stroke={INK} strokeWidth={12} /><ellipse cy={40} rx={270} ry={82} fill="#8e0000" stroke={INK} strokeWidth={12} /><ellipse cy={-24} rx={270} ry={96} fill={RED} stroke={INK} strokeWidth={12} /><Big x={0} y={10} size={100}>停止</Big></g>
    <g transform={`translate(${x} ${y}) rotate(${miss ? interpolate(f, [sl, sl + 10], [0, 80], clamp) : 0})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
      <rect x={-120} y={-760} width={240} height={420} fill="#28b85a" /><rect x={-150} y={-380} width={300} height={80} rx={30} fill="#fff" />
      <path d="M-150 -310 L150 -310 L160 -90 C160 0 60 0 50 -60 L50 250 C50 330 -50 330 -50 250 L-50 -50 C-70 0 -160 -10 -160 -100 Z" fill="#fff" /><path d="M50 -60 L50 -180 M100 -30 L100 -170" fill="none" />
    </g>
    {miss && <g transform={`translate(${430 - (f - sl) * 7} ${1010 - Math.sin(Math.min(3.1, (f - sl) / 8)) * 190}) rotate(${(f - sl) * 24})`} stroke={INK} strokeWidth={10} strokeLinejoin="round"><path d="M0 -70 C30 -10 90 20 120 80 C60 80 30 50 0 10 C-30 50 -60 80 -120 80 C-90 20 -30 -10 0 -70 Z" fill="#ffe14a" /><path d="M-10 -96 L10 -96 L8 -62 L-8 -62 Z" fill="#7a5320" /></g>}
    {miss ? <><Big y={650} size={230} fill="#fff" rot={-9} k={pop(f, sl, 6)} sw={40}>ツルッ</Big><g transform="translate(800 880) rotate(8)"><rect x={-150} y={-84} width={300} height={130} rx={24} fill={INK} stroke="#fff" strokeWidth={9} /><text textAnchor="middle" y={18} fontFamily={G} fontWeight={700} fontSize={100} fill={RED}>71%</text></g></> : <g transform="translate(850 900)"><rect x={-150} y={-84} width={300} height={130} rx={24} fill={INK} stroke="#fff" strokeWidth={9} /><text textAnchor="middle" y={18} fontFamily={G} fontWeight={700} fontSize={100} fill="#7dff6a">70%</text></g>}
  </svg>;
}

/** full charge: the town, the mountain and the Moon go in */
function Suck() {
  const f = useCurrentFrame(), a = F("suck"), b = F("r08"), e = F("g2");
  const [kx, ky] = [Math.sin(f * 2.9) * 10, Math.cos(f * 3.7) * 10];
  const up = interpolate(f, [a + 14, b + 6], [0, 1], { ...clamp, easing: ez });
  const mo = interpolate(f, [b, e - 22], [0, 1], { ...clamp, easing: ez });
  const grow = 300 + 60 * interpolate(f, [a, e], [0, 1], clamp);
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky a="#7a00ff" b="#ff2d86" />
    <g transform={`translate(${860 + (540 - 860) * up} ${1290 - 520 * up}) scale(${1 - 0.95 * up}) rotate(${up * 200})`}><path d="M-300 0 L-60 -420 L60 -420 L300 0 Z" fill="#3d6fd6" stroke={INK} strokeWidth={10} /><path d="M-118 -318 L-60 -420 L60 -420 L118 -318 L60 -350 L20 -300 L-30 -350 L-70 -300 Z" fill="#fff" stroke={INK} strokeWidth={8} /></g>
    <Town up={up} />
    <Robot x={540} y={620} r={grow} pct="100%" suck={1} />
    {up < 1 && <Debris from={a - 20} n={30} big />}
    {f >= b - 6 && mo < 1 && <g transform={`translate(${250 + (540 - 250) * mo + Math.sin(mo * 9) * 90 * (1 - mo)} ${1120 + (735 - 1120) * mo}) scale(${pop(f, b - 6, 9) * (1 - mo * 0.93)}) rotate(${mo * 500 + Math.sin(f) * 5})`}><circle r={230} fill="#ffe98a" stroke={INK} strokeWidth={13} /><circle cx={-120} cy={100} r={34} fill="#e3c65b" /><circle cx={120} cy={-130} r={44} fill="#e3c65b" /><circle cx={150} cy={80} r={24} fill="#e3c65b" />{[-70, 70].map((x) => <g key={x}><circle cx={x} cy={-20} r={42} fill="#fff" stroke={INK} strokeWidth={8} /><circle cx={x} cy={-30} r={13} fill={INK} /></g>)}<ellipse cy={84} rx={42} ry={52} fill={INK} /></g>}
  </svg>;
}

function Graph2() {
  const f = useCurrentFrame(), a = F("g2"), t10 = F("r10"), L = F("drop") - t10, dr = F("drop"), q = F("q"), bk = F("book");
  const at40 = t10 + Math.round(L * 0.42), at60 = t10 + Math.round(L * 0.84), n1 = t10 + Math.round(L * 0.52);
  const w = f < t10 ? 0 : f < at40 ? interpolate(f, [t10, at40], [0, 40], clamp) : f < n1 ? 40 : f < at60 ? interpolate(f, [n1, at60], [40, 60], clamp) : f < dr ? 60 : 0;
  // from the drop on: the coaster ride loops over the peak and down
  const ph = ((f - dr) % 54) / 54, m = f < dr ? w : interpolate(ph, [0, 1], [52, 100], { ...clamp, easing: (t) => t ** 1.5 });
  const intro = f < t10, two = [35, 72];
  const ang = m <= 40 ? -36 : m < 60 ? -20 : f < dr ? 0 : 61;
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Axis /><Track to={intro ? 100 : f < dr ? Math.max(1, w) : 100} />
    {intro && two.map((x, i) => { const at = a + s(0.35) + i * s(1.5); return f < at ? null : <g key={x}><circle cx={gx(x)} cy={gy(70)} r={(24 + (f % 14) * 4) * 1} fill="none" stroke={i ? RED : "#7dff6a"} strokeWidth={12} /><Big x={gx(x) + (i ? 60 : -40)} y={gy(70) - 60 - (i ? 0 : 10)} size={84} fill={i ? "#ff8a8a" : "#7dff6a"} k={pop(f, at, 6)}>{i ? "2回目！" : "1回目"}</Big></g>; })}
    {!intro && <>
      <Tick m={40} t="40分" at={at40} /><Tick m={60} t="60分" at={at60} c={YEL} />
      <Note x={gx(20) + 60} y={gy(25)} t="毎分2%" at={t10 + 20} c={CY} /><Note x={gx(27)} y={gy(97)} t="毎分1%" at={n1} c="#ffb0dd" />
      {f >= dr && <Note x={gx(80) + 40} y={gy(96)} t="−2.5%／分" at={s(T.r11 + T.d11 * 0.3)} c="#ff8a8a" />}
    </>}
    {f >= q && <g><circle cx={gx(72)} cy={gy(70)} r={30 + 8 * Math.sin(f / 2)} fill={RED} stroke="#fff" strokeWidth={9} /><line x1={gx(72)} x2={gx(72)} y1={gy(70)} y2={gy(0)} stroke="#ff7a7a" strokeWidth={9} strokeDasharray="14 10" /><Big x={gx(72) + 150} y={gy(70) + 10} size={120} fill="#ff7a7a" k={1 + 0.09 * Math.sin(f / 2.5)}>？分</Big></g>}
    {!intro && <g transform={`translate(${gx(m)} ${gy(bat(m))}) rotate(${ang}) translate(0 -72)`}><Robot x={0} y={0} r={84} pct={f < dr ? (m >= 60 ? "満" : "充電") : "吸引"} mood={f >= dr ? "panic" : "evil"} /></g>}
    {f >= bk - 2 && null}
  </svg>;
}

/** the robot vacuums the book, chokes on it, spits it out and falls in love */
function BookEnd() {
  const f = useCurrentFrame(), a = F("book"), c = F("choke"), e = F("end");
  const inp = interpolate(f, [a + 2, c - 4], [0, 1], { ...clamp, easing: ez });
  const out = pop(f, c + 14, 9), choke = f >= c - 4 && f < c + 14;
  const x = f < c ? 90 + (540 - 90) * inp : 540, y = f < c ? 168 + (620 - 168) * inp : 620 + (880 - 620) * out;
  const w = f < c ? 128 * (1 + 0.9 * Math.sin(inp * 3.14)) * (1 - 0.7 * inp) : 500 * out;
  const [kx, ky] = kick(f, c + 14, 30);
  return <AbsoluteFill><svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Sky a={f < c + 14 ? "#7a00ff" : "#ff4f9a"} b={f < c + 14 ? "#ff2d86" : YEL} />
    <Robot x={540} y={f < c + 14 ? 520 : 520 - 90 * out} r={choke ? 330 + Math.sin(f * 2.2) * 30 : 330 - 90 * out} pct={f < c ? "吸引" : choke ? "!?" : "感動"} mood={f < c ? "evil" : choke ? "choke" : "love"} suck={f < c ? 1 : 0} />
    {f >= c + 14 && Array.from({ length: 16 }, (_, i) => { const p = ((f - c + i * 9) % 60) / 60; return <path key={i} transform={`translate(${60 + ((i * 173) % 960)} ${1500 - p * 1400}) scale(${1 + (i % 3) * 0.6})`} d="M0 24 C-46 -8 -30 -40 0 -18 C30 -40 46 -8 0 24 Z" fill="#ff2d6f" stroke="#fff" strokeWidth={4} opacity={1 - p} />; })}
  </svg>
    {!choke && <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: x - w / 2, top: y - w * 0.706, width: w, borderRadius: 5, transform: `rotate(${f < c ? inp * 700 : -4 + Math.sin(f / 6) * 3}deg)`, boxShadow: "0 0 0 6px #fff, 0 24px 60px rgba(0,0,0,0.5)" }} />}
    {f >= e && <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: G, fontWeight: 700, fontSize: 48, color: "#fff", background: INK, borderRadius: 14, padding: "6px 26px" }}>ロボットも泣いた<span style={{ color: YEL }}>「最初の一手」</span></div>
      <div style={{ transform: `scale(${pop(f, e + 3, 7) * (1 + 0.03 * Math.sin(f / 3))})` }}><Chip style={{ fontSize: 84, padding: "12px 56px" }}>Amazonで発売中</Chip></div>
      <div style={{ opacity: inn(f, e + 10, 6) }}><SearchPill q="高校入試数学 最後の15分" scale={1.05} /></div>
    </div>}
  </AbsoluteFill>;
}

/* ---------- overlays ---------- */
const HEAD: [string, string, string, string][] = [
  ["zero", "btn", "巨大ロボ掃除機の判定", "人類は、ゴミ。"],
  ["btn", "g1", "止める方法は1つ", "残量70%で押せ！"],
  ["g1", "press", "0% → 70%", "70÷2＝35分後"],
  ["press", "slip", "35分ちょうど", "いま押せ！！"],
  ["suck", "g2", "満タン100%", "吸引、開始。"],
  ["g2", "r10", "チャンスは", "もう1回ある！"],
  ["r10", "drop", "最初の一手", "折れ目の時刻！"],
  ["drop", "q", "吸うと、電池が減る", "毎分2.5%"],
  ["q", "book", "2回目の70%は", "何分後？"],
];
function Headline() {
  const f = useCurrentFrame();
  const h = HEAD.find(([a, b]) => f >= (a === "zero" ? 0 : F(a)) && f < F(b));
  if (!h) return null;
  const at = h[0] === "zero" ? -20 : F(h[0]);
  const sh = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `${Math.round(9 * Math.cos((d * Math.PI) / 180))}px ${Math.round(9 * Math.sin((d * Math.PI) / 180))}px 0 ${INK}`).join(",");
  return <div style={{ position: "absolute", left: 170, right: 20, top: 74, textAlign: "center", fontFamily: G, fontWeight: 700, lineHeight: 1.16, whiteSpace: "nowrap", transform: `scale(${pop(f, at, 7)}) rotate(-2deg)`, textShadow: sh }}>
    <div style={{ fontSize: 66, color: "#fff" }}>{h[2]}</div><div style={{ fontSize: h[3].length > 7 ? 96 : 112, color: YEL }}>{h[3]}</div></div>;
}
const SUB: Record<string, [string, string]> = {
  r01: ["a", "ワレハ、掃除機。人類ハ、ゴミ。"], r02: ["a", "満タンニ、ナッタラ、全部、吸ウ。"], r03: ["m", "止まるのは、残量70%の瞬間だけ！"], r04: ["m", "充電は毎分2%。70÷2で、35分後！"], r05: ["z", "35分！いまなのだ！ポチッ"], r06: ["z", "あ。"],
  r07: ["a", "満タン。吸引、開始。"], r08: ["z", "月まで吸われたのだああ！"], r09: ["m", "まだよ！減るときも、もう一度70%を通る！"], r10: ["m", "80%が40分。残り20%は\n毎分1%で20分。満タンは60分後！"], r11: ["a", "吸ウト、毎分2.5%、減ル。シマッタ。"],
  r12: ["z", "何分後なのだ？\nコメントで、人類を救うのだ！"], r13: ["a", "ソノ本モ、吸ウ。"], r14: ["a", "コレハ、ゴミジャ、ナイ。"],
};
const WHO: Record<string, [string, string]> = { a: ["掃除機", "#d81f1f"], z: ["ずんだもん", "#2f9a4c"], m: ["めたん", "#d0408f"] };
function Subs() {
  const f = useCurrentFrame();
  const id = Object.keys(SUB).find((k) => f >= F(k) && f < s(T[k] + T[`d${k.slice(1)}`] + 0.12));
  if (!id) return null;
  const [w, t] = SUB[id], [n, c] = WHO[w];
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1400, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ background: c, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 32, padding: "5px 26px", borderRadius: 30, marginBottom: -12, zIndex: 2, border: "4px solid #fff" }}>{n}</div>
    <div style={{ background: "#fff", border: `7px solid ${c}`, borderRadius: 28, padding: "20px 28px 14px", fontFamily: G, fontWeight: 700, fontSize: 52, lineHeight: 1.28, color: K.ink, textAlign: "center", whiteSpace: "pre-line", maxWidth: 990, transform: `scale(${0.9 + 0.1 * pop(f, F(id), 8)})` }}>{t}</div></div>;
}
function Count() {
  const f = useCurrentFrame(), cd = F("cd"), b = F("book");
  if (f < cd || f >= b) return null;
  const n = Math.max(0, 5 - Math.floor(((f - cd) / (b - cd)) * 6));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1392, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
    <div style={{ fontFamily: G, fontWeight: 700, fontSize: 180, lineHeight: 1, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke", width: 170, textAlign: "center" }}>{n}</div>
    <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 58, lineHeight: 1.25, borderRadius: 40, padding: "18px 40px" }}>💬 答えはコメントへ<br /><span style={{ color: RED }}>人類を救え！</span></div></div>;
}

export function RoboShort() {
  useBookFonts();
  const f = useCurrentFrame(), book = f >= F("book");
  const flash = [F("btn"), F("slip"), F("suck"), F("choke") + 14].reduce((m, a) => Math.max(m, f >= a ? interpolate(f, [a, a + 5], [0.6, 0], clamp) : 0), 0);
  return <AbsoluteFill style={{ background: INK }}>
    {f < F("btn") ? <Hook /> : f < F("g1") ? <ButtonScene /> : f < F("press") ? <Graph1 /> : f < F("suck") ? <Press /> : f < F("g2") ? <Suck /> : !book ? <Graph2 /> : <BookEnd />}
    {!book && <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: 26, top: 76, width: 128, borderRadius: 5, transform: "rotate(-4deg)", boxShadow: "0 0 0 5px #fff, 0 12px 30px rgba(0,0,0,0.5)" }} />}
    <Headline /><Count />{f < F("end") && <Subs />}
    <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
  </AbsoluteFill>;
}
