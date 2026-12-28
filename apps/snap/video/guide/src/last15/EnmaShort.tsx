import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Chip, G, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import TJ from "./enma_t.json";

/**
 * 「地獄の入試」 — 高校入試 第1巻 第3章 例題3 (カードで決めるテープの切り方), 1080×1920. Sound is mixed outside.
 * 14 cm tape, cards 1..6, two drawn without replacement: a from the left, b from the right.
 * middle = 14−a−b. middle 6 → a+b=8 → 4 of 30 = 2/15. Middle ≤ 5 → 8 of 30 = 4/15 (left for the comments).
 */
const T = TJ as Record<string, number>;
export const ENMA_FRAMES = s(T.total);
const F = (k: string) => s(T[k]);
const YEL = "#ffd91a", RED = "#e8201c", INK = "#1a0808", CREAM = "#fff3d6", BLUE = "#2a7de1", GRN = "#1f9d57";
type P = [number, number];
const kick = (f: number, at: number, a = 30, n = 16): P => (f < at || f > at + n ? [0, 0] : [Math.sin((f - at) * 2.4) * a * (1 - (f - at) / n), Math.cos((f - at) * 3.1) * a * (1 - (f - at) / n)]);
const sq = (t: number) => t * t;

function Big({ x = 540, y, size, fill = "#fff", stroke = INK, sw, children, rot = 0, k = 1 }: { x?: number; y: number; size: number; fill?: string; stroke?: string; sw?: number; children: ReactNode; rot?: number; k?: number }) {
  return <text transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={size} fill={fill} stroke={stroke} strokeWidth={sw ?? size * 0.2} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
}
const Frac = ({ x, y, n, d, size, fill = INK, k = 1 }: { x: number; y: number; n: string; d: string; size: number; fill?: string; k?: number }) => {
  const w = Math.max(n.length, d.length) * size * 0.66;
  return <g transform={`translate(${x} ${y}) scale(${k})`} fontFamily={G} fontWeight={700} fontSize={size} fill={fill} textAnchor="middle"><text y={-size * 0.16}>{n}</text><rect x={-w / 2} y={-size * 0.05} width={w} height={size * 0.09} /><text y={size * 0.92}>{d}</text></g>;
};

/* ---------- places ---------- */
function Hell({ a = "#b3000f", b = "#ff4a12" }: { a?: string; b?: string }) {
  const f = useCurrentFrame();
  const flame = (y: number, h: number, c: string, sp: number, n: number) => <path d={`M0 1920 L0 ${y} ${Array.from({ length: n }, (_, i) => { const w = 1080 / n, x = i * w; return `Q${x + w * 0.1} ${y - h * (0.6 + 0.4 * Math.sin(f / sp + i * 2.1))} ${x + w / 2 + Math.sin(f / sp + i) * 16} ${y - h * (1 + 0.3 * Math.sin(f / sp + i * 1.3))} Q${x + w * 0.8} ${y - h * 0.3} ${x + w} ${y}`; }).join(" ")} L1080 1920 Z`} fill={c} />;
  return <g><rect width={1080} height={1920} fill={a} />
    {Array.from({ length: 20 }, (_, i) => <polygon key={i} points="0,-1700 -84,0 84,0" transform={`translate(540 660) rotate(${i * 18 + f * 0.6})`} fill={i % 2 ? b : "transparent"} opacity={0.5} />)}
    {flame(1330, 170, "#ff7a00", 5, 6)}{flame(1420, 150, "#ffc400", 4, 7)}{flame(1530, 120, "#7a0010", 7, 5)}
    {Array.from({ length: 22 }, (_, i) => { const p = ((f * (3 + (i % 4)) + i * 97) % 1500) / 1500; return <circle key={i} cx={random(`e${i}`) * 1080 + Math.sin(f / 9 + i) * 24} cy={1500 - p * 1500} r={5 + (i % 4) * 2} fill={YEL} opacity={1 - p} />; })}</g>;
}
function Paper() {
  return <g><rect width={1080} height={1920} fill={CREAM} />{Array.from({ length: 9 }, (_, j) => Array.from({ length: 7 }, (_, i) => <g key={`${i}-${j}`} transform={`translate(${i * 180 + (j % 2) * 90} ${1920 - j * 90})`} fill="none" stroke="#f0c98e" strokeWidth={6}><circle r={90} fill={CREAM} /><circle r={62} /><circle r={34} /></g>))}<rect width={1080} height={1330} fill={CREAM} opacity={0.86} /></g>;
}

/* ---------- King Enma: original design ---------- */
type Mood = "angry" | "laugh" | "shock" | "love";
function Enma({ x = 540, y = 700, k = 1, mood = "angry", slam = 0 }: { x?: number; y?: number; k?: number; mood?: Mood; slam?: number }) {
  const f = useCurrentFrame();
  const talking = [1, 2, 3, 5, 12, 13, 14].some((i) => { const n = String(i).padStart(2, "0"); return f >= F(`e${n}`) && f < s(T[`e${n}`] + T[`d${n}`]); });
  const m = mood === "laugh" ? 70 + 14 * Math.sin(f) : mood === "shock" ? 74 : 12 + (talking ? Math.abs(Math.sin(f * 1.2)) * 56 : 0);
  const skin = "#f0452c", O = { stroke: INK, strokeWidth: 12, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return <g transform={`translate(${x} ${y + (mood === "laugh" ? Math.sin(f * 1.1) * 9 : 0)}) scale(${k})`}>
    <path d="M-470 520 C-460 250 -300 190 0 190 C300 190 460 250 470 520 Z" fill="#4a1d8f" {...O} /><path d="M-120 200 L0 420 L120 200 Z" fill="#fff" {...O} />
    {[-1, 1].map((q) => <path key={q} d={`M${q * 220} -70 C${q * 320} -110 ${q * 330} 40 ${q * 226} 50 Z`} fill={skin} {...O} />)}
    <path d="M-250 -110 C-260 150 -150 260 0 260 C150 260 260 150 250 -110 C230 -210 -230 -210 -250 -110 Z" fill={skin} {...O} />
    <path d="M-252 20 C-290 260 -120 400 0 440 C120 400 290 260 252 20 C220 130 150 120 110 90 C60 60 -60 60 -110 90 C-150 120 -220 130 -252 20 Z" fill="#231313" {...O} />
    <ellipse cy={176} rx={92} ry={m * 0.8} fill="#6d0010" {...O} />{m > 26 && [-52, 52].map((q) => <path key={q} d={`M${q - 16} ${176 - m * 0.62} L${q + 16} ${176 - m * 0.62} L${q} ${176 - m * 0.62 + 34} Z`} fill="#fff" stroke={INK} strokeWidth={5} />)}
    <path d="M-46 62 C-60 10 60 10 46 62 C30 88 -30 88 -46 62 Z" fill="#d1301a" {...O} />
    {[-1, 1].map((q) => mood === "laugh" ? <path key={q} d={`M${q * 60} -30 Q${q * 115} -84 ${q * 170} -30`} fill="none" {...O} strokeWidth={18} />
      : mood === "love" ? <polygon key={q} transform={`translate(${q * 115} -34) scale(${1.7 + 0.2 * Math.sin(f / 2)})`} points="0,-34 9,-11 33,-10 14,5 21,29 0,15 -21,29 -14,5 -33,-10 -9,-11" fill={YEL} stroke={INK} strokeWidth={5} />
        : <g key={q}><ellipse cx={q * 115} cy={-34} rx={62} ry={mood === "shock" ? 64 : 50} fill="#fff" {...O} /><circle cx={q * 115 - (mood === "angry" ? q * 12 : 0) + Math.sin(f / 14) * 9} cy={-28} r={mood === "shock" ? 11 : 20} fill={INK} /></g>)}
    {mood !== "love" && [-1, 1].map((q) => <path key={q} d={mood === "shock" ? `M${q * 60} -130 Q${q * 120} -170 ${q * 190} -130` : `M${q * 34} -72 L${q * 196} -134`} fill="none" {...O} strokeWidth={34} />)}
    <path d="M-236 -150 L-262 -330 L262 -330 L236 -150 Z" fill="#262a86" {...O} /><rect x={-300} y={-366} width={600} height={52} rx={14} fill={YEL} {...O} /><rect x={-262} y={-186} width={524} height={50} rx={14} fill={YEL} {...O} />
    <circle cy={-250} r={56} fill={YEL} {...O} /><text y={-222} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={80} fill={RED}>王</text>
    {[-1, 1].map((q) => <g key={q}><path d={`M${q * 290} -330 Q${q * 316 + Math.sin(f / 6) * 14} -230 ${q * 300} -120`} fill="none" stroke={RED} strokeWidth={14} /><circle cx={q * 300} cy={-112} r={18} fill={RED} {...O} strokeWidth={7} /></g>)}
    <g transform={`translate(330 ${330 - 60 * (1 - slam)}) rotate(${-24 + 46 * slam})`}><rect x={-34} y={-250} width={68} height={270} rx={20} fill="#d9a04e" {...O} /><circle cy={20} r={56} fill={skin} {...O} /></g>
  </g>;
}
/** the examinee: an egg with a 必勝 headband */
export function Egg({ x, y, k = 1, mood = "fear", rot = 0, red = 0 }: { x: number; y: number; k?: number; mood?: "fear" | "smug" | "burn" | "happy"; rot?: number; red?: number }) {
  const f = useCurrentFrame(), j = mood === "fear" ? Math.sin(f * 2.6) * 4 : 0;
  return <g transform={`translate(${x + j} ${y}) rotate(${rot}) scale(${k})`} stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-34 96 l-8 34 M34 96 l8 34" fill="none" /><path d={mood === "smug" || mood === "happy" ? "M-88 10 L-138 -50 M88 10 L138 -50" : "M-88 20 L-128 66 M88 20 L128 66"} fill="none" />
    <path d="M0 -124 C74 -124 98 -16 98 24 C98 82 52 108 0 108 C-52 108 -98 82 -98 24 C-98 -16 -74 -124 0 -124 Z" fill={red === 2 ? "#2b2422" : red ? "#ff5a3c" : "#fffdf5"} />
    <path d="M-86 -44 C-40 -28 40 -28 86 -44 L78 -76 C40 -62 -40 -62 -78 -76 Z" fill="#fff" stroke={INK} strokeWidth={7} /><circle cy={-50} r={17} fill={RED} stroke="none" /><path d={`M84 -60 L${132 + Math.sin(f / 2) * 6} -78 M84 -56 L${128} ${-40 + Math.sin(f / 2) * 6}`} strokeWidth={9} stroke="#fff" />
    {[-36, 36].map((q) => mood === "smug" ? <path key={q} d={`M${q - 18} 6 Q${q} -14 ${q + 18} 6`} fill="none" /> : mood === "happy" ? <path key={q} d={`M${q - 18} 4 Q${q} -20 ${q + 18} 4`} fill="none" /> : mood === "burn" ? <path key={q} d={`M${q - 16} -10 L${q + 16} 14 M${q + 16} -10 L${q - 16} 14`} fill="none" /> : <g key={q}><circle cx={q} cy={2} r={20} fill="#fff" strokeWidth={6} /><circle cx={q} cy={0} r={6} fill={INK} stroke="none" /></g>)}
    {mood === "smug" || mood === "happy" ? <path d="M-24 34 Q0 66 24 34 Z" fill="#c0202a" strokeWidth={7} /> : <ellipse cy={52} rx={mood === "burn" ? 30 : 16} ry={mood === "burn" ? 34 : 13 + Math.sin(f) * 4} fill="#7a0d18" strokeWidth={7} />}
  </g>;
}

/* ---------- the tape and the cards ---------- */
const U = 66, X0 = 540 - 7 * U;
function Tape({ y, a, b, open = 0, la, lb, lm, cm = YEL, k = 1 }: { y: number; a: number; b: number; open?: number; la?: string; lb?: string; lm?: string; cm?: string; k?: number }) {
  const seg = (from: number, to: number, dx: number, c: string, t?: string, key?: string) => <g key={key} transform={`translate(${dx} 0)`}><rect x={X0 + from * U} y={y - 48} width={(to - from) * U} height={96} fill={c} stroke={INK} strokeWidth={9} />{Array.from({ length: Math.round(to - from) + 1 }, (_, i) => <line key={i} x1={X0 + (from + i) * U} x2={X0 + (from + i) * U} y1={y + 24} y2={y + 48} stroke={INK} strokeWidth={5} />)}{t && <text x={X0 + ((from + to) / 2) * U} y={y + 17} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={t.length > 4 && to - from < 4 ? 40 : 54} fill={INK}>{t}</text>}</g>;
  return <g transform={`translate(540 ${y}) scale(${k}) translate(-540 ${-y})`}>{seg(0, a, -open * 22, "#ff9ab0", la, "l")}{seg(a, 14 - b, 0, cm, lm, "m")}{seg(14 - b, 14, open * 22, "#8fd0ff", lb, "r")}</g>;
}
const Card = ({ x, y, n, k = 1, rot = 0, c = "#fff", col = INK }: { x: number; y: number; n: string; k?: number; rot?: number; c?: string; col?: string }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}><rect x={-62} y={-86} width={124} height={172} rx={18} fill={c} stroke={INK} strokeWidth={9} /><text y={36} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={104} fill={col}>{n}</text></g>;
const Scissor = ({ x, y, at }: { x: number; y: number; at: number }) => { const f = useCurrentFrame() - at; if (f < -10 || f > 12) return null; const o = f < 0 ? 28 : 4; return <g transform={`translate(${x} ${y + Math.min(0, f) * 14 - 40})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">{[-1, 1].map((q) => <g key={q} transform={`rotate(${q * o})`}><path d="M-11 70 L0 -90 L11 -90 L14 70 Z" transform="rotate(180)" fill="#dfe6f2" /><circle cy={-96} cx={q * 22} r={28} fill="none" stroke={BLUE} strokeWidth={16} /></g>)}</g>; };

/* ---------- scenes ---------- */
function Open() {
  const f = useCurrentFrame(), [kx, ky] = kick(f, 0, 24, 12);
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Hell /><Enma y={760} k={1.12 + 0.12 * Math.max(0, 1 - f / 5)} slam={Math.min(1, f / 3)} /><Egg x={540} y={1300} k={0.86} /></svg>;
}
function Rule() {
  const f = useCurrentFrame(), a = F("rule"), b = F("e03"), g = f >= b;
  const cut = a + s(2.3), o = pop(f, cut, 7) * (f >= cut ? 1 : 0);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Hell /><Enma y={620} k={0.72} slam={f % 40 < 6 ? 1 : 0} />
    <rect x={30} y={870} width={1020} height={476} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
    {!g ? <>
      {[1, 2, 3, 4, 5, 6].map((n, i) => { const up = (n === 2 || n === 5) && f > a + 22 ? pop(f, a + 22, 8) : 0; return <Card key={n} x={170 + i * 148} y={990 - up * 30} n={String(n)} k={0.78 + up * 0.14} c={up ? YEL : "#fff"} />; })}
      <text x={540} y={1128} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={42} fill={RED}>2枚ひく（もどさない）→ a, b</text>
      <Tape y={1220} a={o ? 3 : 0} b={o ? 4 : 0} open={o} la={o ? "a cm" : ""} lb={o ? "b cm" : ""} lm={o ? "真ん中" : "運命テープ 14cm"} k={0.96} />
      <Scissor x={X0 + 3 * U} y={1200} at={cut} /><Scissor x={X0 + 10 * U} y={1200} at={cut} />
    </> : <>
      <Tape y={950} a={3} b={4} open={1} la="a" lb="b" lm="真ん中" k={0.96} />
      {[["6cm", "天国", "#8fd8ff", "☁"], ["それ以外", "地獄", "#ff7a5c", ""]].map(([l, r, c], i) => { const k = pop(f, b + 6 + i * s(1.5), 7); return <g key={l} transform={`translate(${290 + i * 500} 1190) scale(${k})`}><rect x={-225} y={-130} width={450} height={260} rx={30} fill={c} stroke={INK} strokeWidth={10} /><text y={-40} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={66} fill={INK}>{l}</text><Big x={0} y={92} size={118} fill={i ? "#7a0010" : "#fff"} stroke={i ? "#fff" : BLUE}>{r}</Big></g>; })}
    </>}
  </svg>;
}
function Half() {
  const f = useCurrentFrame(), a = F("half"), d1 = a + s(1.5);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}><Hell a="#0a4fbf" b="#27b6ff" />
    <Egg x={540} y={760} k={2.5 + 0.05 * Math.sin(f / 2)} mood="smug" rot={Math.sin(f / 5) * 5} />
    {["6！", "6じゃない！"].map((t, i) => <g key={t} transform={`translate(${250 + i * 540} 1180) scale(${pop(f, a + 3 + i * 14, 7)})`}><rect x={-215} y={-74} width={430} height={140} rx={30} fill={i ? "#ff7a5c" : "#8fd8ff"} stroke={INK} strokeWidth={10} /><text y={24} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={i ? 66 : 84} fill={INK}>{t}</text></g>)}
    {f >= d1 && <g transform={`translate(850 540) rotate(12) scale(${pop(f, d1, 6)})`}><circle r={150} fill={YEL} stroke={INK} strokeWidth={11} /><Frac x={0} y={-8} n="1" d="2" size={120} fill={RED} /></g>}
  </svg>;
}
/** draws 1 and 3 → middle 10 cm → the trap door */
function Fall() {
  const f = useCurrentFrame(), a = F("fall"), d = F("drop"), [kx, ky] = kick(f, F("e05"), 34);
  const dy = f < d - 6 ? 0 : sq((f - d + 6) / 8) * 260;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Hell /><Enma y={620} k={0.72} mood="laugh" slam={1} />
    <Card x={300} y={900} n="1" k={pop(f, a, 7)} rot={-8} c="#ff9ab0" /><Card x={780} y={900} n="3" k={pop(f, a, 7)} rot={8} c="#8fd0ff" />
    <Tape y={1070} a={1} b={3} open={1} la="1" lb="3" lm="10cm" cm="#ff7a5c" />
    {f >= d - 6 && <path d="M390 1330 L690 1330 L760 1400 L320 1400 Z" fill={INK} />}
    <Egg x={540} y={1240 + dy} k={0.85} rot={dy / 5} />
    {f >= F("e05") - 2 && <g transform={`translate(540 830) rotate(-10) scale(${interpolate(f, [F("e05") - 2, F("e05") + 4], [2.4, 1], clamp)})`}><rect x={-270} y={-160} width={540} height={270} rx={26} fill="rgba(255,255,255,0.94)" stroke={RED} strokeWidth={24} /><text y={62} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={220} fill={RED}>地獄</text></g>}
  </svg>;
}
/** 激辛ラーメン地獄 */
function Ramen() {
  const f = useCurrentFrame(), a = F("drop"), h = f - a, hit = 10, [kx, ky] = kick(f, a + hit, 40, 20);
  const y = h < hit ? interpolate(h, [0, hit], [-200, 830], { ...clamp, easing: sq }) : 800 + Math.sin(f / 3) * 26;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Hell a="#7a0010" b="#ff2d00" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${240 + i * 200} ${600 - ((f * 5 + i * 60) % 200)} q50 -60 0 -120 q-50 -60 0 -120`} stroke="#fff" strokeWidth={26} fill="none" opacity={0.4} strokeLinecap="round" />)}
    <ellipse cx={540} cy={900} rx={470} ry={150} fill="#fff" stroke={INK} strokeWidth={14} /><ellipse cx={540} cy={906} rx={420} ry={118} fill="#e01000" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${190 + i * 78} ${880 + (i % 3) * 22} q34 ${-34 + Math.sin(f / 3 + i) * 14} 70 0 t70 0`} fill="none" stroke="#ffe08a" strokeWidth={16} strokeLinecap="round" />)}
    <Egg x={540} y={y} k={1.9} mood="burn" red={h >= hit ? 1 : 0} rot={Math.sin(f / 2) * 8} />
    {h >= hit && [-1, 1].map((q) => <g key={q} transform={`translate(${540 + q * 200} ${y - 60}) rotate(${q * 70})`}>{[0, 1, 2].map((i) => <circle key={i} cy={-((h * 9 + i * 40) % 130)} r={18 + ((h * 9 + i * 40) % 130) / 5} fill="#fff" opacity={0.85 - ((h * 9 + i * 40) % 130) / 170} />)}</g>)}
    <path d="M124 960 C140 1240 340 1310 540 1310 C740 1310 940 1240 956 960 C860 1090 220 1090 124 960 Z" fill={RED} stroke={INK} strokeWidth={14} /><path d="M150 1010 C300 1130 780 1130 930 1010" fill="none" stroke={YEL} strokeWidth={18} strokeDasharray="44 26" />
    <Big y={1246} size={104} fill="#fff">激辛地獄</Big>
    {h >= hit && h < hit + 26 && Array.from({ length: 40 }, (_, i) => { const t = h - hit, g = random(`s${i}`) * 3.14, v = 18 + random(`v${i}`) * 34; return <circle key={i} cx={540 + Math.cos(g) * v * t} cy={860 - Math.sin(g) * v * t + t * t * 1.5} r={16 - t * 0.3} fill={i % 3 ? "#ff2a00" : "#ffe08a"} />; })}
  </svg>;
}
function MathScene() {
  const f = useCurrentFrame(), a = F("e07"), p = F("e08"), g = F("e09"), no = F("e10"), al = F("e11");
  const pairs = [["2", "6"], ["3", "5"], ["6", "2"], ["5", "3"]], [kx, ky] = kick(f, no + 6, 20);
  const eq = f >= a + s(1.7), cur = f < p ? [3, 5] : f < p + s(0.9) ? [2, 6] : f < p + s(1.9) ? [3, 5] : [5, 3];
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Paper />
    <Tape y={470} a={cur[0]} b={cur[1]} open={1} la={f < p ? "a" : String(cur[0])} lb={f < p ? "b" : String(cur[1])} lm="6cm" />
    <g transform={`translate(540 640) scale(${eq ? pop(f, a + s(1.7), 7) : 0})`}><rect x={-400} y={-76} width={800} height={136} rx={26} fill={INK} /><text y={20} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={82} fill="#fff">a＋b ＝ 14−6 ＝ <tspan fill={YEL}>8</tspan></text></g>
    {f >= p && pairs.map(([m, n], i) => { const k = pop(f, p + [0, s(0.9), s(1.9), s(2.15)][i], 7); const x = 165 + i * 250; return <g key={i} opacity={f >= p + [0, s(0.9), s(1.9), s(2.15)][i] ? 1 : 0} transform={`translate(${x} 850) scale(${k})`}><Card x={-52} y={0} n={m} k={0.8} rot={-6} c="#ff9ab0" /><Card x={52} y={0} n={n} k={0.8} rot={6} c="#8fd0ff" /></g>; })}
    {f >= g && f < al && <g transform={`translate(540 1130) scale(${pop(f, g, 7)})`}><Card x={-90} y={0} n="4" rot={-7} c="#ff9ab0" /><Card x={90} y={0} n="4" rot={7} c="#8fd0ff" />{f >= no + 6 && <><path d="M-190 -110 L190 110 M190 -110 L-190 110" stroke={RED} strokeWidth={38} strokeLinecap="round" /><Big x={0} y={176} size={74} fill="#fff" stroke={RED} sw={18}>4は1枚だけ！</Big></>}</g>}
    {f >= al && <g><g transform={`translate(270 1130) scale(${pop(f, al, 7)})`}><text textAnchor="middle" y={-30} fontFamily={G} fontWeight={700} fontSize={56} fill={INK}>全部で</text><text textAnchor="middle" y={62} fontFamily={G} fontWeight={700} fontSize={80} fill={RED}>6×5＝30</text></g>
      <Frac x={570} y={1130} n="4" d="30" size={96} k={pop(f, al + s(1.9), 7)} /><text x={682} y={1160} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={90} fill={INK} opacity={f >= al + s(2.8) ? 1 : 0}>＝</text>
      {f >= al + s(2.8) && <><circle cx={890} cy={1138} r={142 * pop(f, al + s(2.8), 6)} fill={YEL} stroke={RED} strokeWidth={16} /><Frac x={890} y={1128} n="2" d="15" size={118} fill={RED} k={pop(f, al + s(2.8), 6)} /></>}</g>}
  </svg>;
}
function Quest() {
  const f = useCurrentFrame(), q = F("q"), r = q + s(1.1), [kx, ky] = kick(f, r, 26);
  const c = [[3, 6], [4, 5], [6, 4], [5, 6]][Math.floor(f / 16) % 4];
  return <svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Hell a="#3b0a78" b="#ff2d86" /><Enma y={690} k={0.86} mood={f < r ? "shock" : "angry"} slam={f >= r && f < r + 14 ? 1 : 0} />
    <rect x={30} y={1010} width={1020} height={336} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
    <Tape y={1100} a={c[0]} b={c[1]} open={1} la="a" lb="b" lm="？" k={0.94} cm={YEL} />
    <text x={540} y={1230} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={64} fill={INK}>真ん中が <tspan fill={RED} fontSize={86}>5cm以下</tspan> → 天国</text>
    <text x={540} y={1312} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={36} fill="#6b4a3a">1〜6のカードを2枚（もどさない）・テープ14cm</text>
  </svg>;
}
function BookEnd() {
  const f = useCurrentFrame(), a = F("book"), e = F("end"), st = a + s(1.9), [kx, ky] = kick(f, st, 26);
  const g = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 }), w = 128 + g * 372, x = 26 + g * 264, y = 76 + g * 474;
  return <AbsoluteFill><svg width={1080} height={1920} style={{ position: "absolute", left: kx, top: ky }}><Hell a="#d98a00" b="#fff06a" /><Enma y={420} k={0.8} mood="love" slam={f >= st ? 1 : 0} />
    {[[90, 1180, 0.62], [990, 1180, 0.62]].map(([ex, ey, k], i) => <Egg key={i} x={ex} y={ey - Math.abs(Math.sin(f / 4 + i)) * 40} k={k} mood="happy" />)}</svg>
    <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 5, transform: `rotate(${-3 + Math.sin(f / 7) * 1.5}deg)`, boxShadow: "0 0 0 6px #fff, 0 24px 60px rgba(0,0,0,0.5)" }} />
    {f >= st && <svg width={1080} height={1920} style={{ position: "absolute" }}><g transform={`translate(800 640) rotate(12) scale(${interpolate(f, [st, st + 5], [2.6, 1], clamp)})`}><circle r={128} fill="rgba(255,255,255,0.95)" stroke={RED} strokeWidth={16} /><text y={-18} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={50} fill={RED}>地獄公認</text><text y={64} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={88} fill={RED}>採用</text></g></svg>}
    {f >= e && <div style={{ position: "absolute", left: 0, right: 0, top: 1278, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ transform: `scale(${pop(f, e + 2, 7) * (1 + 0.03 * Math.sin(f / 3))})` }}><Chip style={{ fontSize: 88, padding: "12px 56px" }}>Amazonで発売中</Chip></div>
      <div style={{ opacity: inn(f, e + 8, 6) }}><SearchPill q="高校入試数学 最後の15分" scale={1.05} /></div></div>}
  </AbsoluteFill>;
}

/* ---------- overlays ---------- */
const HEAD: [string, string, string, string][] = [
  ["zero", "rule", "落ちたら、激辛。", "地獄の入試"], ["rule", "e03", "カードを2枚ひけ", "運命テープを切る"], ["e03", "half", "真ん中がちょうど", "6cmなら天国"], ["half", "fall", "6か、6じゃないか！", "確率は2分の1？"],
  ["math", "e09", "最初の一手", "a＋bは、いくつ？"], ["e09", "e11", "これは入る？", "(4, 4) のワナ"], ["e11", "q", "天国の確率は", "たったこれだけ！"], ["q", "book", "ルール変更", "天国の確率は？"],
];
function Headline() {
  const f = useCurrentFrame(), h = HEAD.find(([a, b]) => f >= (a === "zero" ? 0 : F(a)) && f < F(b));
  if (!h) return null;
  const at = h[0] === "zero" ? -20 : F(h[0]), sh = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => `${Math.round(9 * Math.cos((d * Math.PI) / 180))}px ${Math.round(9 * Math.sin((d * Math.PI) / 180))}px 0 ${INK}`).join(",");
  return <div style={{ position: "absolute", left: 170, right: 20, top: 74, textAlign: "center", fontFamily: G, fontWeight: 700, lineHeight: 1.16, whiteSpace: "nowrap", transform: `scale(${pop(f, at, 7)}) rotate(-2deg)`, textShadow: sh }}><div style={{ fontSize: 66, color: "#fff" }}>{h[2]}</div><div style={{ fontSize: h[3].length > 7 ? 98 : h[3].length < 6 ? 140 : 114, color: YEL }}>{h[3]}</div></div>;
}
const SUB: Record<string, [string, string]> = {
  e01: ["a", "地獄の入試へ、ようこそ。"], e02: ["a", "カードを2枚ひけ。\n運命テープを、右と左から切る。"], e03: ["a", "真ん中が6cmなら、天国。\nそれ以外は、地獄。"], e04: ["z", "6か、6じゃないか！\n確率は2分の1なのだ！"], e05: ["a", "地獄。"], e06: ["z", "辛いのだああ！"],
  e07: ["m", "真ん中が6なら、aとbの和は、8！"], e08: ["m", "2と6、3と5。\n逆も入れて、4通り。"], e09: ["z", "4と4も、あるのだ！"], e10: ["m", "4のカードは、1枚だけ！"], e11: ["m", "全部で6×5の30通り。\n30分の4で、15分の2！"],
  e12: ["a", "正解。だが、ルール変更。\n5cm以下なら、天国。"], e13: ["a", "確率を、コメントで言え。"], e14: ["a", "その本。地獄の教科書に、採用。"],
};
const WHO: Record<string, [string, string]> = { a: ["閻魔さま", "#b3000f"], z: ["ずんだもん", "#2f9a4c"], m: ["めたん", "#d0408f"] };
function Subs() {
  const f = useCurrentFrame(), id = Object.keys(SUB).find((k) => f >= F(k) && f < s(T[k] + T[`d${k.slice(1)}`] + 0.1));
  if (!id) return null;
  const [w, t] = SUB[id], [n, c] = WHO[w];
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1400, display: "flex", flexDirection: "column", alignItems: "center" }}><div style={{ background: c, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 32, padding: "5px 26px", borderRadius: 30, marginBottom: -12, zIndex: 2, border: "4px solid #fff" }}>{n}</div><div style={{ background: "#fff", border: `7px solid ${c}`, borderRadius: 28, padding: "20px 28px 14px", fontFamily: G, fontWeight: 700, fontSize: 52, lineHeight: 1.28, color: K.ink, textAlign: "center", whiteSpace: "pre-line", maxWidth: 990, transform: `scale(${0.9 + 0.1 * pop(f, F(id), 8)})` }}>{t}</div></div>;
}
function Count() {
  const f = useCurrentFrame(), cd = F("cd"), b = F("book");
  if (f < cd || f >= b) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1392, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}><div style={{ fontFamily: G, fontWeight: 700, fontSize: 180, lineHeight: 1, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke", width: 170, textAlign: "center" }}>{Math.max(1, 3 - Math.floor(((f - cd) / (b - cd)) * 3))}</div><div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 58, lineHeight: 1.25, borderRadius: 40, padding: "18px 40px" }}>💬 答えはコメントへ<br /><span style={{ color: RED }}>地獄から脱出せよ！</span></div></div>;
}
export function EnmaShort() {
  useBookFonts();
  const f = useCurrentFrame(), book = f >= F("book");
  const flash = [F("rule"), F("e05"), F("drop") + 10, F("q"), F("book") + s(1.9)].reduce((m, a) => Math.max(m, f >= a ? interpolate(f, [a, a + 5], [0.55, 0], clamp) : 0), 0);
  return <AbsoluteFill style={{ background: INK }}>
    {f < F("rule") ? <Open /> : f < F("half") ? <Rule /> : f < F("fall") ? <Half /> : f < F("drop") ? <Fall /> : f < F("math") ? <Ramen /> : f < F("q") ? <MathScene /> : !book ? <Quest /> : <BookEnd />}
    {!book && <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: 26, top: 76, width: 128, borderRadius: 5, transform: "rotate(-4deg)", boxShadow: "0 0 0 5px #fff, 0 12px 30px rgba(0,0,0,0.5)" }} />}
    <Headline /><Count />{f < F("end") && <Subs />}<AbsoluteFill style={{ background: "#fff", opacity: flash }} />
  </AbsoluteFill>;
}
