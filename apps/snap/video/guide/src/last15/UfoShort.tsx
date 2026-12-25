import type { ReactNode } from "react";
import { AbsoluteFill, Freeze, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Chip, G, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./ufo_t.json";

/**
 * 「スイカ半分こ、失敗したら地球没収」 — 高校入試 第1巻 第1章 実戦, 1080×1920. Sound is mixed outside (mix.wav).
 * A(0,8) B(−4,0) C(6,0) D(2,0): whole 40; straight down 16/24 (wrong); through (1,0) 20/20;
 * from D to Q on AB: △QBD=20 → Q(−2/3, 20/3) (left for the comments, never drawn at the right place on purpose).
 */
const T = TJ as Record<string, number>;
export const UFO_FRAMES = s(T.total);
const U = 62, BASE = 1240;
type P = [number, number];
const pt = (x: number, y: number): P => [540 + (x - 1) * U, BASE - y * U];
const A = pt(0, 8), B = pt(-4, 0), C = pt(6, 0), D = pt(2, 0);
const str = (...p: P[]) => p.map((q) => q.join(",")).join(" ");
const YEL = "#ffe14a", RED = "#ff3b30", LIME = "#9dff57", PINK = "#ff5fb4";
const F = (k: string) => s(T[k]);
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const kick = (f: number, at: number, a = 34, n = 16) => (f < at || f > at + n ? [0, 0] : [Math.sin((f - at) * 2.4) * a * (1 - (f - at) / n), Math.cos((f - at) * 3.1) * a * (1 - (f - at) / n)]);

function Big({ x = 540, y, size, fill = "#fff", stroke = "#12081f", sw, children, rot = 0, k = 1 }: { x?: number; y: number; size: number; fill?: string; stroke?: string; sw?: number; children: ReactNode; rot?: number; k?: number }) {
  return <text x={0} y={0} transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw ?? size * 0.2} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}

/* ---------- original alien: a purple jelly with one huge eye and a judge's gavel ---------- */
function Alien({ mood, talk }: { mood: "smug" | "shock" | "love"; talk: number }) {
  const f = useCurrentFrame();
  const r = mood === "shock" ? 11 : 20, lx = mood === "shock" ? 0 : Math.sin(f / 13) * 14;
  return (
    <g>
      <path d={`M-88 60 C-96 -60 -60 -118 0 -118 C60 -118 96 -60 88 60 Z`} fill="#8a4dff" stroke="#1c0b38" strokeWidth={7} />
      {[-1, 1].map((k) => <g key={k}><path d={`M${k * 40} -108 Q${k * 62} -150 ${k * 54 + Math.sin(f / 4 + k) * 8} -172`} stroke="#1c0b38" strokeWidth={7} fill="none" /><circle cx={k * 54 + Math.sin(f / 4 + k) * 8} cy={-174} r={13} fill={LIME} stroke="#1c0b38" strokeWidth={5} /></g>)}
      <ellipse cx={0} cy={-42} rx={52} ry={mood === "smug" ? 40 : 54} fill="#fff" stroke="#1c0b38" strokeWidth={6} />
      {mood === "love" ? <g transform={`translate(0 -44) scale(${1.1 + 0.15 * Math.sin(f / 2)})`}><polygon points="0,-34 9,-11 33,-10 14,5 21,29 0,15 -21,29 -14,5 -33,-10 -9,-11" fill={YEL} stroke="#1c0b38" strokeWidth={4} /></g>
        : <><circle cx={lx} cy={-40} r={r + 8} fill="#ff2d6f" /><circle cx={lx} cy={-40} r={r * 0.7} fill="#1c0b38" /><circle cx={lx - 8} cy={-50} r={6} fill="#fff" /></>}
      {mood === "smug" && <path d="M-62 -92 L56 -76" stroke="#1c0b38" strokeWidth={13} strokeLinecap="round" />}
      <ellipse cx={0} cy={33} rx={26} ry={5 + talk * 17} fill="#1c0b38" />
    </g>
  );
}
function Ufo({ x = 540, y = 560, k = 1, mood = "smug", tilt = 0 }: { x?: number; y?: number; k?: number; mood?: "smug" | "shock" | "love"; tilt?: number }) {
  const f = useCurrentFrame();
  const talking = [1, 2, 4, 9, 10, 13, 14].some((i) => { const n = String(i).padStart(2, "0"); return f >= F(`u${n}`) && f < s(T[`u${n}`] + T[`d${n}`]); });
  const talk = talking ? Math.abs(Math.sin(f * 1.25)) : 0;
  return (
    <g transform={`translate(${x + Math.sin(f / 11) * 12} ${y + Math.sin(f / 7) * 9}) rotate(${tilt + Math.sin(f / 9) * 3}) scale(${k})`}>
      <g transform="translate(0 -38) scale(0.92)"><Alien mood={mood} talk={talk} /></g>
      <path d="M-128 0 C-128 -210 128 -210 128 0 Z" fill="rgba(140,240,255,0.2)" stroke="#c8f7ff" strokeWidth={6} />
      <ellipse cx={0} cy={14} rx={290} ry={62} fill="#59647f" stroke="#12081f" strokeWidth={8} />
      <ellipse cx={0} cy={-2} rx={286} ry={46} fill="#aeb9d4" />
      <ellipse cx={0} cy={-12} rx={150} ry={22} fill="#7c88a8" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-240 + i * 60} cy={24 + (1 - ((i - 4) / 4) ** 2) * 22} r={14} fill={(i + Math.floor(f / 3)) % 3 ? "#38425e" : [RED, YEL, LIME][i % 3]} stroke="#12081f" strokeWidth={4} />)}
    </g>
  );
}

function City({ red }: { red: number }) {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0736" /><stop offset="0.45" stopColor="#5a1a7a" /><stop offset="0.7" stopColor="#ff5d6c" /></linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LIME} stopOpacity="0.75" /><stop offset="1" stopColor={LIME} stopOpacity="0.12" /></linearGradient>
        <radialGradient id="flesh" cx="0.45" cy="0.7" r="0.8"><stop offset="0" stopColor="#ff6b70" /><stop offset="1" stopColor="#f0263f" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      {Array.from({ length: 24 }, (_, i) => <polygon key={i} points="0,-1500 -36,0 36,0" transform={`translate(540 640) rotate(${i * 15 + f * 0.7})`} fill={i % 2 ? "rgba(255,225,74,0.07)" : "rgba(255,95,180,0.10)"} />)}
      {Array.from({ length: 15 }, (_, i) => {
        const h = 190 + random(`h${i}`) * 420, x = i * 76 - 20;
        return <g key={i}><rect x={x} y={1270 - h} width={70} height={h} fill={i % 2 ? "#24103f" : "#190a30"} />{Array.from({ length: Math.floor(h / 46) }, (_, j) => <rect key={j} x={x + 12 + (j % 2) * 26} y={1284 - h + j * 44} width={18} height={20} fill={random(`w${i}-${j}-${Math.floor(f / 20)}`) > 0.45 ? "#ffd76a" : "#3a2258"} />)}</g>;
      })}
      <rect y={1262} width={1080} height={660} fill="#2a1244" />
      <rect y={1262} width={1080} height={12} fill="#ff8fc7" />
      {Array.from({ length: 12 }, (_, i) => {
        const dir = i % 2 ? 1 : -1, x = (((i * 97 + dir * f * (5 + (i % 4))) % 1160) + 1160) % 1160 - 40, y = 1330 + (i % 3) * 14 - Math.abs(Math.sin(f / 2 + i)) * 16;
        return <g key={i} transform={`translate(${x} ${y}) scale(${dir} 1)`} stroke="#0d0419" strokeWidth={4} strokeLinecap="round"><path d={`M0 0 L0 -24 M0 -20 L-14 -38 M0 -20 L14 -38 M0 0 L${-12 * Math.sin(f / 2 + i)} 20 M0 0 L${12 * Math.sin(f / 2 + i)} 20`} fill="none" stroke="#fff" strokeWidth={6} /><circle cx={0} cy={-36} r={12} fill={[YEL, PINK, LIME, "#7fe3ff"][i % 4]} /></g>;
      })}
      {red > 0 && <rect width={1080} height={1920} fill={RED} opacity={red * (0.12 + 0.14 * Math.abs(Math.sin(f / 5)))} />}
    </g>
  );
}

/* ---------- the melon ---------- */
const SEEDS: P[] = [[-0.3, 6.1], [0.6, 5.2], [-1.3, 4.3], [0.2, 3.7], [1.7, 4.1], [-2, 2.7], [-0.6, 2.2], [1.1, 2.6], [2.7, 2.9], [3.7, 1.9], [-2.7, 1.5], [0.4, 1.35], [2.1, 1.7], [-1.4, 1.2]];
function MelonArt({ face }: { face: "calm" | "panic" }) {
  const f = useCurrentFrame();
  const h = (y: number) => BASE - y * U;
  return (
    <g>
      <polygon points={str(A, B, C)} fill="url(#flesh)" />
      <defs><clipPath id="tri"><polygon points={str(A, B, C)} /></clipPath></defs>
      <g clipPath="url(#tri)">
      <rect x={200} y={h(0.95)} width={700} height={70} fill="#fff6d8" />
      <rect x={200} y={h(0.55)} width={700} height={70} fill="#2fa84a" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${235 + i * 56} ${h(0.55)} l14 12 l-10 12 l12 14`} stroke="#0f5c26" strokeWidth={9} fill="none" />)}
      </g>
      {SEEDS.map(([x, y], i) => { const p = pt(x, y); return <ellipse key={i} cx={p[0]} cy={p[1]} rx={7} ry={12} fill="#26090d" transform={`rotate(${(i * 37) % 50 - 25} ${p[0]} ${p[1]})`} />; })}
      <polygon points={str(A, B, C)} fill="none" stroke="#4a0712" strokeWidth={9} strokeLinejoin="round" />
      {/* a tiny face: the melon is scared too */}
      <g transform={`translate(${pt(0.75, 3.1)[0]} ${pt(0.75, 3.1)[1] + (face === "panic" ? Math.sin(f * 2) * 4 : 0)})`}>
        {[-46, 46].map((x) => <g key={x}><circle cx={x} cy={0} r={27} fill="#fff" stroke="#26090d" strokeWidth={5} /><circle cx={x + Math.sin(f / 5) * 8} cy={face === "panic" ? -6 : 4} r={9} fill="#26090d" /></g>)}
        <ellipse cx={0} cy={48} rx={face === "panic" ? 20 : 12} ry={face === "panic" ? 22 + Math.sin(f) * 4 : 6} fill="#26090d" />
      </g>
    </g>
  );
}
/** cut from top point P to base point Q; gap opens; each half can be lifted */
function Melon({ cut, gap = 0, lift = [0, 0], face, id }: { cut?: [P, P]; gap?: number; lift?: [number, number]; face: "calm" | "panic"; id: string }) {
  if (!cut || gap <= 0) return <MelonArt face={face} />;
  const [p, q] = cut;
  return (
    <>
      <defs>
        <clipPath id={`${id}l`}><polygon points={str([p[0], p[1] - 40], [0, p[1] - 40], [0, BASE + 40], [q[0], BASE + 40], q)} /></clipPath>
        <clipPath id={`${id}r`}><polygon points={str([p[0], p[1] - 40], [1080, p[1] - 40], [1080, BASE + 40], [q[0], BASE + 40], q)} /></clipPath>
      </defs>
      <g transform={`translate(${-gap} ${-lift[0]}) rotate(${-gap / 24} ${B[0]} ${BASE})`}><g clipPath={`url(#${id}l)`}><MelonArt face={face} /></g></g>
      <g transform={`translate(${gap} ${-lift[1]}) rotate(${gap / 24} ${C[0]} ${BASE})`}><g clipPath={`url(#${id}r)`}><MelonArt face={face} /></g></g>
    </>
  );
}
/** a colossal blade from the sky. tip at q, pointing up through p */
function Blade({ p, q, off = 0, glow = false }: { p: P; q: P; off?: number; glow?: boolean }) {
  const a = (Math.atan2(p[0] - q[0], q[1] - p[1]) * 180) / Math.PI;
  return (
    <g transform={`translate(${q[0]} ${q[1]}) rotate(${a}) translate(0 ${-off})`}>
      {glow && <polygon points="0,30 -40,-90 -40,-1000 40,-1000 40,-90" fill={YEL} opacity={0.35} />}
      <polygon points="0,18 -24,-70 -24,-860 24,-860 24,-70" fill="#eef4ff" stroke="#12081f" strokeWidth={7} strokeLinejoin="round" />
      <polygon points="0,18 -24,-70 -24,-860 -4,-860 -4,-70" fill="#aebfe0" />
      <rect x={-62} y={-890} width={124} height={34} rx={10} fill={YEL} stroke="#12081f" strokeWidth={7} />
      <rect x={-26} y={-1240} width={52} height={352} rx={14} fill="#c22" stroke="#12081f" strokeWidth={7} />
    </g>
  );
}
function Juice({ at, x, y = 1000 }: { at: number; x: number; y?: number }) {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 30) return null;
  return <>{Array.from({ length: 70 }, (_, i) => { const a = random(`a${i}`) * 6.28, v = 14 + random(`v${i}`) * 38; return <ellipse key={i} cx={x + Math.cos(a) * v * f * 0.8} cy={y + Math.sin(a) * v * f * 0.8 + f * f * 1.1} rx={i % 5 ? 15 - f * 0.35 : 8} ry={i % 5 ? 15 - f * 0.35 : 13} fill={i % 5 ? (i % 2 ? "#ff3350" : "#ff8a94") : "#26090d"} />; })}</>;
}
const Tag = ({ p, dy, dx = 0, t, c = "#fff" }: { p: P; dy: number; dx?: number; t: string; c?: string }) => <Big x={p[0] + dx} y={p[1] + dy} size={46} fill={c} sw={12}>{t}</Big>;

function Weigh({ at, l, r, xl, xr, ok }: { at: number; l: number; r: number; xl: number; xr: number; ok: boolean }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const n = interpolate(f, [at, at + 14], [0, 1], clamp);
  const bx = (x: number, v: number, big: boolean) => (
    <g>
      <polygon points={`${x > 540 ? 620 : 460},620 ${x - 130},1240 ${x + 130},1240`} fill="url(#beam)" />
      <g transform={`translate(${x} 1000) scale(${pop(f, at, 7)})`}><circle r={104} fill={ok ? LIME : big ? RED : "#fff"} stroke="#12081f" strokeWidth={9} /><text textAnchor="middle" y={40} fontFamily={G} fontWeight={700} fontSize={116} fill={!ok && big ? "#fff" : "#12081f"}>{Math.round(v * n)}</text></g>
    </g>
  );
  return <>{bx(xl, l, l > r)}{bx(xr, r, r > l)}</>;
}

/* ---------- the story, as a pure function of the frame (so the rewind can play it backwards) ---------- */
const CUT1: [P, P] = [A, pt(0, 0)], CUT2: [P, P] = [A, pt(1, 0)];
function World() {
  const f = useCurrentFrame();
  const c1 = F("chop1"), c2 = F("chop2"), s2 = F("s2"), s3 = F("s3");
  const part = f < s2 ? 1 : f < s3 ? 2 : 3;
  const [k0, k1] = [0, c1, c2, s3 + 5, F("q")].reduce((a, t) => { const k = kick(f, t); return [a[0] + k[0], a[1] + k[1]]; }, [0, 0]);
  const chopAt = part === 1 ? c1 : c2, cut = part === 1 ? CUT1 : CUT2;
  const down = interpolate(f, [chopAt - 4, chopAt], [1, 0], clamp);
  const gap = part < 3 && f >= chopAt ? 20 + 46 * pop(f, chopAt, 9) : 0;
  const wAt = part === 1 ? F("u04") - 6 : F("u09") - 6;
  const li = part === 1 ? [40, -4] : [26, 26];
  const wl = f >= wAt && part < 3 ? pop(f, wAt, 8) : 0;
  const fall = part === 1 ? interpolate(f, [0, 3], [150, 0], clamp) : part === 3 ? interpolate(f, [s3, s3 + 5], [1300, 0], clamp) : 0;
  const sq = (part === 1 ? pop(f, 3, 5) : part === 3 ? pop(f, s3 + 5, 5) : 1);
  const sweep = 0.52 + 0.4 * Math.sin((f - F("u10")) / 9); // the hovering cut: never rests on the answer
  const Q = lerp(B, A, sweep);
  const mood = (part === 2 && f >= F("u09") - 4) ? "shock" : "smug";
  const ring = [0, s3 + 5].filter((a) => f >= a && f < a + 16);
  const m7 = f - F("u07");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: k0, top: k1 }}>
      <City red={part === 1 ? 1 : part === 3 ? 1 : 0} />
      <polygon points="430,600 650,600 960,1262 120,1262" fill="url(#beam)" opacity={0.55} />
      {ring.map((a) => <ellipse key={a} cx={540} cy={1262} rx={(f - a) * 60} ry={(f - a) * 13} fill="none" stroke="#fff" strokeWidth={22 - (f - a)} />)}
      <g transform={`translate(0 ${-fall}) translate(540 ${BASE}) scale(${1.14 - 0.14 * sq} ${0.8 + 0.2 * sq}) translate(-540 ${-BASE})`}>
        <Melon id={`p${part}`} cut={cut} gap={gap} lift={[li[0] * wl, li[1] * wl]} face={f % 200 < 0 ? "calm" : "panic"} />
      </g>
      {part === 3 && f >= F("u12") && <g>
        <polygon points={str(Q, B, D)} fill="#26c6ff" opacity={0.75} />
        <Big x={(Q[0] + B[0] + D[0]) / 3} y={(Q[1] + 2 * BASE) / 3 + 40} size={104} fill="#fff" k={1 + 0.06 * Math.sin(f / 3)}>{Math.round(24 * sweep)}</Big>
      </g>}
      <Ufo mood={mood} tilt={mood === "shock" ? Math.sin(f) * 7 : 0} />
      {mood === "shock" && Array.from({ length: 7 }, (_, i) => <circle key={i} cx={680 + Math.sin(i * 2 + f / 6) * 40} cy={540 - ((f * 6 + i * 38) % 240)} r={20 + (((f * 6 + i * 38) % 240) / 8)} fill="#3a3148" opacity={0.7 - ((f * 6 + i * 38) % 240) / 360} />)}
      {/* labels */}
      {fall === 0 && f > 20 && !(gap > 0 && wl > 0) && <><Tag p={A} dy={-14} dx={part === 3 ? 74 : 0} t="A" /><Tag p={B} dy={6} dx={-36} t="B" /><Tag p={C} dy={6} dx={36} t="C" /></>}
      {part === 1 && f >= F("u03") && f < c1 + 14 && <Blade p={cut[0]} q={cut[1]} off={down * 1500} />}
      {part === 1 && f >= F("u03") && f < c1 && <line x1={A[0]} y1={620} x2={A[0]} y2={1250} stroke={YEL} strokeWidth={9} strokeDasharray="26 18" strokeDashoffset={-f * 5} />}
      {/* the fix: same height, halve the base */}
      {part === 2 && m7 >= 0 && f < c2 && <g>
        {m7 > 6 && m7 < 62 && <g><line x1={A[0]} y1={A[1]} x2={A[0]} y2={BASE} stroke={YEL} strokeWidth={12} strokeDasharray={504} strokeDashoffset={interpolate(m7, [6, 18], [504, 0], clamp)} /><Big x={A[0] - 100} y={960} size={74} fill={YEL} k={pop(m7, 14, 7)}>高さ8</Big></g>}
        <rect x={B[0]} y={BASE + 6} width={interpolate(m7, [30, 50], [0, 5 * U], clamp)} height={24} fill="#26c6ff" stroke="#12081f" strokeWidth={5} />
        <rect x={pt(1, 0)[0]} y={BASE + 6} width={interpolate(m7, [50, 70], [0, 5 * U], clamp)} height={24} fill={PINK} stroke="#12081f" strokeWidth={5} />
        <Big x={pt(-2.2, 0)[0]} y={BASE + 112} size={100} fill="#6fdcff" k={pop(m7, 78, 6)}>5</Big><Big x={pt(4.2, 0)[0]} y={BASE + 112} size={100} fill="#ff9fd2" k={pop(m7, 92, 6)}>5</Big>
        {m7 > 100 && <g><line x1={A[0]} y1={A[1]} x2={540} y2={BASE} stroke={YEL} strokeWidth={10} strokeDasharray="26 18" strokeDashoffset={-f * 6} /><circle cx={540} cy={BASE + 4} r={24 + Math.sin(f / 2) * 7} fill={YEL} stroke="#12081f" strokeWidth={7} /><Big x={540} y={BASE + 104} size={60} fill={YEL} k={pop(m7, 100, 7)}>(1, 0)</Big></g>}
      </g>}
      {part === 2 && f >= F("u08") && f < c2 + 14 && <Blade p={cut[0]} q={cut[1]} off={down * 1500} glow />}
      <Juice at={c1} x={A[0]} /><Juice at={c2} x={520} />
      {part === 1 && f >= wAt && <Weigh at={wAt} l={16} r={24} xl={330} xr={730} ok={false} />}
      {part === 2 && f >= wAt && <Weigh at={wAt} l={20} r={20} xl={340} xr={750} ok />}
      {/* stage 3: the hovering blade from seed D */}
      {part === 3 && f > s3 + 14 && <g>
        <line x1={D[0]} y1={D[1]} x2={Q[0]} y2={Q[1]} stroke={YEL} strokeWidth={12} strokeDasharray="28 16" strokeDashoffset={f * 5} />
        <g transform={`translate(${Q[0]} ${Q[1]})`}><circle r={21} fill={YEL} stroke="#12081f" strokeWidth={7} /></g>
        <Big x={Q[0] - 74} y={Q[1] + 10} size={70} fill={YEL}>Q?</Big>
        <circle cx={D[0]} cy={D[1]} r={30 + (f % 16) * 3} fill="none" stroke={RED} strokeWidth={9} opacity={1 - (f % 16) / 16} />
        <ellipse cx={D[0]} cy={D[1] - 6} rx={15} ry={24} fill="#26090d" stroke={YEL} strokeWidth={6} /><Tag p={D} dy={80} t="D(2, 0)" c={YEL} />
      </g>}
      {part === 3 && f > F("u11") && f < F("u12") && <g opacity={1}><circle cx={540} cy={BASE} r={16} fill="#fff" /><g transform={`translate(322 ${BASE + 74}) rotate(-5) scale(${pop(f, F("u11") + 8, 7)})`}><rect x={-190} y={-48} width={330} height={74} rx={14} fill={RED} stroke="#fff" strokeWidth={6} /><text textAnchor="middle" x={-25} y={6} fontFamily={G} fontWeight={700} fontSize={46} fill="#fff">まん中 ✕</text></g></g>}
    </svg>
  );
}

/* ---------- Earth is confiscated ---------- */
function EarthScene() {
  const f = useCurrentFrame(), a = F("suck"), o = F("over");
  const k = interpolate(f, [a + 26, o], [1, 0.05], { ...clamp, easing: (t) => t * t });
  const y = interpolate(f, [a + 26, o], [1130, 560], { ...clamp, easing: (t) => t * t * t });
  const st = pop(f, a + 8, 8), over = f >= o;
  const [kx, ky] = kick(f, o, 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}>
      <rect width={1080} height={1920} fill="#07031a" />
      {Array.from({ length: 90 }, (_, i) => <line key={i} x1={random(`x${i}`) * 1080} x2={random(`x${i}`) * 1080} y1={(random(`y${i}`) * 1920 - f * 30 + 19200) % 1920} y2={((random(`y${i}`) * 1920 - f * 30 + 19200) % 1920) + 8 + (f > a + 26 ? 60 : 0)} stroke="#fff" strokeWidth={4} opacity={0.7} />)}
      <polygon points="430,600 650,600 1000,1700 80,1700" fill={LIME} opacity={over ? 0 : 0.3} />
      {!over && <g transform={`translate(${540 + Math.sin(f * 1.7) * 12} ${y}) scale(${k}) rotate(${f > a + 26 ? (f - a - 26) * 14 : Math.sin(f) * 4})`}>
        <circle r={400} fill="#1e90ff" stroke="#fff" strokeWidth={14} />
        <path d="M-300 -190 C-190 -350 -30 -300 -70 -180 C-110 -90 -250 -40 -330 -70 Z M60 -310 C220 -330 340 -170 300 -90 C210 -40 150 -150 80 -180 Z M-120 200 C0 130 160 200 100 300 C0 380 -130 320 -120 200 Z" fill="#37c25b" />
        {[-120, 120].map((x) => <g key={x}><circle cx={x} cy={-10} r={74} fill="#fff" stroke="#06122a" strokeWidth={10} /><circle cx={x} cy={-30} r={22} fill="#06122a" /><path d={`M${x} 70 q${x > 0 ? 40 : -40} 80 0 ${130}`} stroke="#bfeaff" strokeWidth={34} fill="none" strokeLinecap="round" /></g>)}
        <ellipse cx={0} cy={150} rx={76} ry={86 + Math.sin(f * 1.5) * 14} fill="#06122a" /><ellipse cx={0} cy={196} rx={46} ry={30} fill="#ff5470" />
        <g transform={`translate(0 -262) rotate(-9) scale(${st * 0.82})`}><rect x={-330} y={-130} width={660} height={260} rx={28} fill="rgba(255,255,255,0.93)" stroke={RED} strokeWidth={24} /><text textAnchor="middle" y={78} fontFamily={G} fontWeight={700} fontSize={220} fill={RED}>没収</text></g>
      </g>}
      <Ufo y={over ? 700 : 520} k={over ? 1.35 : 1.15} mood={over ? "love" : "smug"} />
      {over && <><Big y={1130} size={230} fill={RED} k={pop(f, o, 6)}>地球</Big><Big y={1360} size={190} fill="#fff" k={pop(f, o + 4, 6)}>終了</Big></>}
    </svg>
  );
}
function Rewind() {
  const f = useCurrentFrame(), a = F("rew"), b = F("s2");
  const n = Math.round(interpolate(f, [a, b], [F("over") - 2, F("u03") + 2], clamp));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(0.45) contrast(1.25)", transform: `translateX(${Math.sin(f * 4) * 18}px) skewX(${Math.sin(f * 3) * 3}deg)` }}><Freeze frame={n}>{n >= F("suck") ? <EarthScene /> : <World />}</Freeze></AbsoluteFill>
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i * 263 + f * 97) % 2000) - 60, height: 14 + (i % 4) * 16, background: i % 2 ? "rgba(255,255,255,0.4)" : "rgba(60,220,255,0.35)" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 130, color: "#fff", textShadow: "8px 0 0 #f0f, -8px 0 0 #0ff" }}>◀◀ 巻き戻し</div>
    </AbsoluteFill>
  );
}

/* ---------- overlay: headline, subtitles, first move, countdown ---------- */
const HEAD: [string, string, ReactNode, ReactNode][] = [
  ["zero", "u03", "ぴったり半分に切れ", "ズレたら 地球没収"],
  ["u03", "u04", "ぴったり半分に切れ", "ズレたら 地球没収"],
  ["u04", "suck", "ブブーッ！", "16 対 24"],
  ["s2", "chop2", "高さが同じなら", "底辺を半分に！"],
  ["chop2", "s3", "20 対 20", "地球、セーフ！"],
  ["s3", "u12", "第2ラウンド", "種Dから切れ"],
  ["u12", "q", "最初の一手", "40÷2＝20 が先！"],
  ["q", "book", "左が20になる", "点Qの座標は？"],
];
function Headline() {
  const f = useCurrentFrame();
  const h = HEAD.find(([a, b]) => f >= (a === "zero" ? 0 : F(a)) && f < F(b));
  if (!h) return null;
  const at = h[0] === "zero" || h[0] === "u03" ? -20 : F(h[0]);
  const bad = h[0] === "u04";
  const sh = "0 0 0 #12081f, 6px 6px 0 #12081f, -6px 6px 0 #12081f, 6px -6px 0 #12081f, -6px -6px 0 #12081f, 0 9px 0 #12081f, 0 -7px 0 #12081f, 8px 0 0 #12081f, -8px 0 0 #12081f";
  return (
    <div style={{ position: "absolute", left: 170, right: 20, top: 74, textAlign: "center", fontFamily: G, fontWeight: 700, lineHeight: 1.16, whiteSpace: "nowrap", transform: `scale(${pop(f, at, 7)}) rotate(-2deg)`, textShadow: sh }}>
      <div style={{ fontSize: 70, color: "#fff" }}>{h[2]}</div>
      <div style={{ fontSize: 98, color: bad ? "#ff6a60" : YEL }}>{h[3]}</div>
    </div>
  );
}
const SUB: Record<string, [string, string]> = {
  u01: ["a", "地球人。このスイカを、ぴったり半分に切れ。"], u02: ["a", "ずれたら、地球、没収。"], u03: ["z", "楽勝なのだ！まっすぐ、ドーン！"], u04: ["a", "16と、24。はい、没収。"], u05: ["z", "地球がああああ！"],
  u06: ["m", "巻き戻し！"], u07: ["m", "高さは同じ。だから底辺10を、5と5に分ける。"], u08: ["z", "ここなのだああ！"], u09: ["a", "20と20。ぴったり、だと？"], u10: ["a", "では次は、この種、Dから切れ。"],
  u11: ["z", "真ん中じゃないのだ！終わったのだ！"], u12: ["m", "最初の一手。先に、半分の面積を出す。40÷2で、20！"], u13: ["a", "では、点Qの座標を言え。コメントで。"], u14: ["a", "その本も、没収。"], u15: ["z", "それは、Amazonで買うのだ！"],
};
const WHO: Record<string, [string, string]> = { a: ["宇宙人", "#7a3cff"], z: ["ずんだもん", "#2f9a4c"], m: ["めたん", "#d0408f"] };
function Subs() {
  const f = useCurrentFrame();
  const id = Object.keys(SUB).find((k) => f >= F(k) && f < s(T[k] + T[`d${k.slice(1)}`] + 0.12));
  if (!id) return null;
  const [w, t] = SUB[id], [n, c] = WHO[w];
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1400, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ background: c, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 32, padding: "5px 26px", borderRadius: 30, marginBottom: -12, zIndex: 2, border: "4px solid #fff" }}>{n}</div>
      <div style={{ background: "#fff", border: `7px solid ${c}`, borderRadius: 28, padding: "20px 28px 14px", fontFamily: G, fontWeight: 700, fontSize: 52, lineHeight: 1.28, color: K.ink, textAlign: "center", textWrap: "balance", maxWidth: 990, transform: `scale(${0.9 + 0.1 * pop(f, F(id), 8)})` }}>{t}</div>
    </div>
  );
}
function QuestionUi() {
  const f = useCurrentFrame(), a = F("q"), cd = F("cd"), b = F("book");
  if (f < a || f >= b) return null;
  const n = Math.max(0, 10 - Math.floor(((f - cd) / (b - cd)) * 11));
  return (
    <>
      <div style={{ position: "absolute", left: 30, right: 30, top: 1336, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 38, color: "#fff", background: "rgba(18,8,31,0.88)", borderRadius: 16, padding: "9px 0" }}>A(0, 8)　B(−4, 0)　C(6, 0)　Qは辺AB上</div>
      {f >= cd && <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1412, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
          <div style={{ fontFamily: G, fontWeight: 700, fontSize: 170, lineHeight: 1, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke", transform: `scale(${1 + 0.25 * (1 - (((f - cd) % 7) / 7))})`, width: 250, textAlign: "center" }}>{n}</div>
          <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 56, lineHeight: 1.25, borderRadius: 40, padding: "18px 36px" }}>💬 答えはコメントへ<br /><span style={{ color: RED }}>地球を救え！</span></div>
        </div>
      </>}
    </>
  );
}
/** the corner book is beamed up, then becomes the end card */
function Book() {
  const f = useCurrentFrame(), a = F("book"), e = F("end");
  const g = f < a ? 0 : interpolate(f, [a, a + 26], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const w = 128 + g * 402, x = 26 + g * 249, y = 76 + g * 454;
  return (
    <>
      {f >= a && <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect width={1080} height={1920} fill="#12062b" opacity={interpolate(f, [a, a + 8], [0, 1], clamp)} />
        {Array.from({ length: 24 }, (_, i) => <polygon key={i} points="0,-1600 -60,0 60,0" transform={`translate(540 900) rotate(${i * 15 + f * 1.4})`} fill={i % 2 ? "rgba(255,225,74,0.16)" : "rgba(157,255,87,0.12)"} />)}
        <polygon points="440,370 640,370 930,1330 150,1330" fill={LIME} opacity={0.32 + 0.12 * Math.sin(f)} />
        <Ufo y={360} k={1.05} mood="love" />
      </svg>}
      <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 5, transform: `rotate(${-4 + g * (4 + Math.sin(f / 5) * 3)}deg)`, boxShadow: "0 0 0 5px #fff, 0 20px 60px rgba(0,0,0,0.6)" }} />
      {f >= e && <div style={{ position: "absolute", left: 0, right: 0, top: 1396, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ transform: `scale(${pop(f, e + 4, 7) * (1 + 0.03 * Math.sin(f / 3))})` }}><Chip style={{ fontSize: 84, padding: "12px 56px" }}>Amazonで発売中</Chip></div>
        <div style={{ opacity: inn(f, e + 12, 6) }}><SearchPill q="高校入試数学 最後の15分" scale={1.05} /></div>
      </div>}
      {f >= e && <div style={{ position: "absolute", left: 0, right: 0, top: 1302, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 48, color: "#fff", textShadow: "0 4px 0 #12081f", opacity: inn(f, e, 6) }}>宇宙人も欲しがる<span style={{ color: YEL }}>「最初の一手」</span></div>}
    </>
  );
}

export function UfoShort() {
  useBookFonts();
  const f = useCurrentFrame();
  const earth = f >= F("suck") && f < F("rew"), rew = f >= F("rew") && f < F("s2");
  const flash = [0, F("chop1"), F("chop2"), F("over"), F("s3") + 5].reduce((m, a) => Math.max(m, f >= a ? interpolate(f, [a, a + 5], [a ? 0.6 : 0, 0], clamp) : 0), 0);
  return (
    <AbsoluteFill style={{ background: "#12081f" }}>
      {earth ? <EarthScene /> : rew ? <Rewind /> : f < F("book") + 8 ? <World /> : null}
      {!earth && !rew && <Headline />}
      <QuestionUi />
      <Book />
      {f < F("end") + 200 && !(f >= F("end")) && <Subs />}
      <Sequence layout="none"><AbsoluteFill style={{ background: "#fff", opacity: flash }} /></Sequence>
    </AbsoluteFill>
  );
}
