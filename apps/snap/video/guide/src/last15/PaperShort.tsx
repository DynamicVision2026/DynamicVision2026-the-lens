import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Chip, Cover, G, HANDF, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import { INK, PEN, Pen, Written, penFrom, type Stroke } from "./TrickShort";

/**
 * Pen-on-paper Shorts taken straight from the published book (1080×1920, music only). Each one has a
 * beginning, a middle and an end:
 *   HOOK (0–3.4 s)  the slow way on a scratch memo, stamped 時間切れ — 「…したら、負け。」
 *   FIRST MOVE      the blue pen makes the chapter's 最初の一手, with one beat that says WHY it works
 *   (1)(2)(3)       the same tool answers all three; a red pen circles them
 *   END             「最後の大問で、点を落とさない。」 → the book lands on the paper
 * One spec per problem:
 *   stairs = 第5章 例題3 (1段か2段ずつ上る階段)   clock = 第8章 例題3 (3時からの時計の針)
 *   cut    = 第12章 例題1 (ななめに切った四角柱)
 */
export type PaperProps = { k: "stairs" | "clock" | "cut"; fast?: boolean; ad?: boolean }; // fast = 2.8 s opening: the boss asks the question from frame 0
// ad = the ~25 s paid version: fast opening, the book on screen from frame 0, the paper part sped up, a two-book ending
const RED = "#d8372b";
const YEL = "#f3cf5b";
const HOOK = 3.4; // seconds (inside the paper part)
const FAST_OPEN = 2.8;
const OPEN = 9; // opening: countdown → the last-month strategy (基礎は広げない／最後の2つの大問に集中) → the boss appears
const END = 10.8; // ending: boss down → the strategy again → the big book
type W = { text: string; x: number; y: number; size: number; a: number; b: number; w: number; maru?: boolean };
type Box = { x: number; y: number; w: number; h: number; a: number; b: number };
type Arc = { p: [number, number, number, number, number, number]; a: number; b: number }; // x1,y1, cx,cy, x2,y2
const em = (t: string) => [...t].reduce((n, ch) => n + (/[0-9().]/.test(ch) ? 0.6 : ch === " " ? 0.3 : ch === "°" ? 0.45 : 1), 0);
const wr = (text: string, x: number, y: number, size: number, a: number, d: number, maru = false): W => ({ text, x, y, size, a: s(a), b: s(a + d), w: em(text) * size, maru });
const Y = ({ children }: { children: ReactNode }) => <span style={{ color: YEL }}>{children}</span>;
const P = (t: ReactNode, x: number, y: number, size = 42, color = INK, weight = 400) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: G, fontWeight: weight, fontSize: size, lineHeight: 1.15, color, opacity: 0.93, whiteSpace: "nowrap" }}>{t}</div>
);
const Tag = ({ n }: { n: number }) => <div style={{ position: "absolute", left: 110, top: 34, background: INK, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 34, padding: "4px 20px", borderRadius: 6 }}>大問 {n}</div>;

type Spec = {
  q: ReactNode; // the question the boss asks in the fast opening
  hook: ReactNode; // top text during the hook
  memo: string[]; // the slow way, scribbled on the scratch memo
  printed: ReactNode;
  extra?: (f: number) => ReactNode; // the WHY picture
  writes: W[];
  boxes?: Box[];
  arcs?: Arc[];
  caps: [number, ReactNode, number][]; // [start second, text, size] — each runs until the next
  maru: number; // second the red circles start
  book: number; // second the book lands
  bookAt: [number, number, number]; // x, y, width
  end: number;
  sub: string;
  n: number; // 大問 number = the boss
  slow: string; // the slow attack that misses
};

// ------------------------------------------------------------ 第5章 例題3：階段
const SX = (i: number) => 110 + (i - 1) * 122, SY = (i: number) => 505 - i * 38;
const stairPath = () => {
  let d = `M110,505`;
  for (let i = 1; i <= 7; i++) d += ` L${SX(i)},${SY(i)} L${SX(i) + 122},${SY(i)}`;
  return d + ` L964,505 Z`;
};
const stepNum = (i: number, t: string, a: number, d = 0.35) => wr(t, SX(i) + (122 - em(t) * 54) / 2, SY(i) - 64, 54, a, d);
const STAIRS: Spec = {
  q: <>7段の階段、<br />上り方は何通り？</>,
  hook: <>階段の上り方。<br /><Y>書き出したら、負け。</Y></>,
  memo: ["1111111　111112　111121　111211", "112111　121111　211111　11122", "11212　11221　12112　12121 …", "あと何通り…？"],
  printed: (
    <>
      <Tag n={5} />
      {P("階段を、1回に1段か2段ずつ上ります。", 110, 98, 40)}
      <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={stairPath()} fill="rgba(255,255,255,0.55)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ position: "absolute", left: SX(i), top: SY(i) + 8, width: 122, textAlign: "center", fontFamily: G, fontSize: 24, color: "#8a8f98" }}>{i}段目</div>)}
      {P("(1) 4段目までの上り方は？", 110, 560)}
      {P("(2) 7段目までの上り方は？", 110, 660)}
      {P("(3) 4段目がこわれていたら？", 110, 760)}
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{ position: "absolute", left: 118 + (i - 1) * 105, top: 852, width: 90, textAlign: "center", fontFamily: G, fontWeight: i === 4 ? 700 : 400, fontSize: 26, color: i === 4 ? RED : "#8a8f98" }}>{i === 4 ? "4段✕" : `${i}段`}</div>)}
    </>
  ),
  // WHY: the step before 3段目 is 1段目 (a 2-step) or 2段目 (a 1-step) — two arrows into 3段目
  arcs: [
    { p: [SX(1) + 61, SY(1) - 74, SX(2) + 40, SY(3) - 150, SX(3) + 44, SY(3) - 74], a: s(5.7), b: s(6.2) },
    { p: [SX(2) + 61, SY(2) - 74, SX(2) + 122, SY(3) - 118, SX(3) + 60, SY(3) - 74], a: s(6.3), b: s(6.7) },
  ],
  writes: [
    stepNum(1, "1", 4.4), stepNum(2, "2", 4.9),
    wr("1＋2＝3", 110, 180, 44, 7.0, 0.9), stepNum(3, "3", 8.0),
    wr("2＋3＝5", 110, 236, 44, 8.6, 0.9), stepNum(4, "5", 9.6),
    wr("5", 670, 544, 82, 10.2, 0.4, true),
    stepNum(5, "8", 11.2), stepNum(6, "13", 11.7, 0.45), stepNum(7, "21", 12.3, 0.45),
    wr("21", 670, 644, 82, 13.0, 0.5, true),
    ...["1", "2", "3", "0", "3", "3", "6"].map((t, i) => wr(t, 146 + i * 105, 884, 60, 14.3 + i * 0.5 + (i > 3 ? 0.2 : 0), 0.32)),
    wr("6", 716, 744, 82, 18.1, 0.4, true),
  ],
  caps: [
    [HOOK + 0.2, <>最初の一手：<Y>前の2つを足す</Y></>, 74],
    [5.5, <>なぜ？ 3段目の直前は<br /><Y>1段目か2段目だけ</Y></>, 70],
    [10.9, <>あとは<Y>同じ足し算</Y>を続けるだけ</>, 70],
    [13.8, <>こわれた段には <Y>0</Y> を書く</>, 78],
  ],
  maru: 19.0, book: 21.8, bookAt: [868, 560, 146], end: 28,
  sub: "第5章「場合の数」より", n: 5, slow: "ぜんぶ書き出す",
};

// ------------------------------------------------------------ 第8章 例題3：時計
const Clock = () => {
  const cx = 250, cy = 280, r = 165;
  return (
    <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.6)" stroke={INK} strokeWidth={5} />
      <path d={`M${cx},${cy} L${cx},${cy - 120} A120,120 0 0 1 ${cx + 120},${cy} Z`} fill="rgba(201,84,31,0.2)" />
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={cx + (r - 8) * Math.sin(t)} y1={cy - (r - 8) * Math.cos(t)} x2={cx + (r - (i % 3 ? 22 : 30)) * Math.sin(t)} y2={cy - (r - (i % 3 ? 22 : 30)) * Math.cos(t)} stroke={INK} strokeWidth={i % 3 ? 3 : 5} />;
      })}
      {[["12", 0, -112], ["3", 116, 12], ["6", 0, 136], ["9", -116, 12]].map(([t, dx, dy]) => <text key={t as string} x={cx + (dx as number)} y={cy + (dy as number)} textAnchor="middle" fontFamily={G} fontSize={32} fill={INK}>{t}</text>)}
      <line x1={cx} y1={cy} x2={cx} y2={cy - 128} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx + 84} y2={cy} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={9} fill={INK} />
    </svg>
  );
};
const CLOCK: Spec = {
  q: <>長針と短針、次に<br />重なるのは何分後？</>,
  hook: <>時計の針の問題。<br /><Y>5.5でわったら、負け。</Y></>,
  memo: ["90 ÷ 5.5 ＝ ？", "5.5 ） 90.0　→　16.3636363…", "わり切れない…", "答えは何分後…？"],
  printed: (
    <>
      <Tag n={5} />
      <Clock />
      {P("3時ちょうどから考えます。", 480, 104, 38)}
      {P("長針：1分に 6°", 480, 160, 38)}
      {P("短針：1分に 0.5°", 480, 210, 38)}
      {P("(1) 短針は長針より何度先？", 110, 486)}
      {P("(2) 初めて重なるのは何分後？", 110, 606)}
      {P("(3) 初めて一直線になるのは？", 110, 796)}
    </>
  ),
  writes: [
    wr("6−0.5＝5.5°ずつ追いつく", 480, 276, 38, 4.4, 1.4),
    wr("÷5.5 は ×2÷11 と同じ", 480, 330, 38, 6.4, 1.4),
    wr("→ 角度×2÷11", 486, 392, 48, 8.0, 1.0),
    wr("90°", 690, 470, 82, 9.9, 0.5, true),
    wr("90×2÷11＝180÷11", 110, 668, 44, 11.0, 1.8),
    wr("16と11分の4", 580, 654, 60, 13.0, 1.0, true),
    wr("(90＋180)×2÷11＝540÷11", 110, 858, 40, 14.8, 2.2),
    wr("49と11分の1", 668, 846, 54, 17.2, 1.0, true),
  ],
  boxes: [{ x: 472, y: 384, w: 366, h: 70, a: s(9.1), b: s(9.6) }],
  caps: [
    [HOOK + 0.2, <>最初の一手：<Y>角度×2÷11</Y></>, 78],
    [6.0, <>なぜ？ <Y>5.5 ＝ 11÷2</Y> だから</>, 76],
    [10.6, <>追いつく角度を<Y>入れるだけ</Y></>, 76],
    [14.4, <>一直線も、<Y>同じ式</Y></>, 84],
  ],
  maru: 18.7, book: 21.5, bookAt: [158, 150, 184], end: 27.8,
  sub: "第8章「特殊算」より", n: 5, slow: "5.5でわり算",
};

// ------------------------------------------------------------ 第12章 例題1：ななめに切った四角柱
const prismPts = (ox: number, oy: number, k: number, hs: number[]) => {
  const b: [number, number][] = [[0, 0], [200 * k, 0], [290 * k, -65 * k], [90 * k, -65 * k]].map(([x, y]) => [ox + x, oy + y] as [number, number]);
  const t = b.map(([x, y], i) => [x, y - hs[i] * 27 * k] as [number, number]);
  return { b, t };
};
const pts = (p: [number, number][]) => p.map((q) => q.join(",")).join(" ");
const Prism = () => {
  const { b, t } = prismPts(140, 540, 1, [4, 6, 10, 8]);
  const L = (p: [number, number], q: [number, number], dash = false) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={4} strokeDasharray={dash ? "10 9" : undefined} strokeLinecap="round" />;
  const T = (txt: string, x: number, y: number, size = 34) => <text x={x} y={y} fontFamily={G} fontSize={size} fill={INK}>{txt}</text>;
  return (
    <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <polygon points={pts(t)} fill="rgba(201,84,31,0.2)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {L(b[0], b[1])}{L(b[1], b[2])}{L(b[2], b[3], true)}{L(b[3], b[0], true)}
      {L(b[0], t[0])}{L(b[1], t[1])}{L(b[2], t[2])}{L(b[3], t[3], true)}
      {T("4", 104, 500)}{T("6", 352, 470)}{T("10", 444, 360)}{T("8", 242, 400)}
      {T("6 cm", 200, 582, 30)}{T("6 cm", 400, 530, 30)}
    </svg>
  );
};
// WHY: the same solid, turned upside down and stacked on top, makes a straight prism of height 14
const Stacked = ({ f }: { f: number }) => {
  const at = s(7.0);
  if (f < at) return null;
  const k = 0.42, ox = 846, oy = 470;
  const low = prismPts(ox, oy, k, [4, 6, 10, 8]);
  const full = prismPts(ox, oy, k, [14, 14, 14, 14]);
  const drop = interpolate(f, [at, at + 14], [-60, 0], clamp);
  const o = inn(f, at, 8);
  const face = (a: [number, number][], fill: string, dy = 0) => <polygon points={pts(a.map(([x, y]) => [x, y + dy] as [number, number]))} fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
  return (
    <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      {/* upper (turned-over) copy: front-left, front-right faces between the cut and the flat top */}
      {face([low.t[0], low.t[1], full.t[1], full.t[0]], "rgba(35,55,168,0.22)", drop)}
      {face([low.t[1], low.t[2], full.t[2], full.t[1]], "rgba(35,55,168,0.32)", drop)}
      {face(full.t, "rgba(35,55,168,0.14)", drop)}
      {/* lower solid */}
      {face([low.b[0], low.b[1], low.t[1], low.t[0]], "rgba(201,84,31,0.28)")}
      {face([low.b[1], low.b[2], low.t[2], low.t[1]], "rgba(201,84,31,0.4)")}
      <text x={ox + 56} y={oy + 42} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={25} fill={INK}>重ねると高さ14</text>
    </svg>
  );
};
const CUT: Spec = {
  q: <>ななめに切った立体。<br />体積は？</>,
  hook: <>ななめ切りの体積。<br /><Y>分けて計算したら、負け。</Y></>,
  memo: ["四角柱と…三角柱に分ける？", "6×6×4＝144　のこりは…", "ここの高さは 2？ 4？ 6？", "わからない…"],
  printed: (
    <>
      <Tag n={6} />
      {P("底面が1辺6cmの正方形、高さ12cmの四角柱を", 110, 96, 36)}
      {P("ななめに切りました。たての辺は 4・6・10・8 cm。", 110, 144, 36)}
      <Prism />
      {P("(1) 平均の高さは？", 110, 626)}
      {P("(2) 下に残った立体の体積は？", 110, 726)}
      {P("(3) 切り取った上の体積は？", 110, 866)}
    </>
  ),
  extra: (f) => <Stacked f={f} />,
  writes: [
    wr("4＋10＝14", 530, 232, 48, 4.4, 1.0),
    wr("6＋8＝14", 530, 298, 48, 5.6, 1.0),
    wr("平均 14÷2＝7", 530, 540, 48, 8.9, 1.2),
    wr("7", 520, 610, 82, 10.3, 0.4, true),
    wr("6×6×7", 110, 786, 46, 11.4, 0.9),
    wr("252", 720, 710, 82, 12.5, 0.7, true),
    wr("6×6×12−252", 110, 926, 46, 13.8, 1.4),
    wr("180", 690, 850, 82, 15.4, 0.7, true),
  ],
  caps: [
    [HOOK + 0.2, <>最初の一手：<Y>向かい合う辺を足す</Y></>, 66],
    [6.8, <>なぜ？ さかさまに重ねると<br /><Y>高さ14の四角柱</Y>。その半分</>, 62],
    [11.0, <>体積 ＝ <Y>底面積×平均の高さ</Y></>, 70],
  ],
  maru: 16.8, book: 19.6, bookAt: [176, 236, 190], end: 25.9,
  sub: "第12章「立体の切断と体積」より", n: 6, slow: "分けて計算",
};

const SPECS: Record<PaperProps["k"], Spec> = { stairs: STAIRS, clock: CLOCK, cut: CUT };
const midLen = (sp: Spec) => sp.maru + 3.0; // the paper part ends 3 s after the red circles start
const openLen = (fast?: boolean) => (fast ? FAST_OPEN : OPEN);
export const AD_END = 8.0; // ad ending: boss down 1.2 s → strategy 2 s → both books 4.8 s
const AD_BOOKAT = 3.2;
const adMid = (sp: Spec) => quick(sp).maru + 2.0;
export const paperFrames = ({ k, fast, ad }: PaperProps) =>
  ad ? s(FAST_OPEN) + s(adMid(SPECS[k])) + s(AD_END) : s(openLen(fast)) + s(midLen(SPECS[k])) + s(END);

const arcPts = ([x1, y1, cx, cy, x2, y2]: Arc["p"]) => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  return [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2] as [number, number];
});
function strokesOf(sp: Spec): Stroke[] {
  const ws: Stroke[] = sp.writes.map((q) => ({ a: q.a, b: q.b, pts: [[q.x, q.y + q.size * 0.62], [q.x + q.w, q.y + q.size * 0.62]] as [number, number][], wiggle: true }));
  const bs: Stroke[] = (sp.boxes ?? []).map((q) => ({ a: q.a, b: q.b, pts: [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h], [q.x, q.y]] as [number, number][] }));
  const as: Stroke[] = (sp.arcs ?? []).map((q) => ({ a: q.a, b: q.b, pts: arcPts(q.p) }));
  return [...ws, ...bs, ...as].sort((p, q) => p.a - q.a);
}

/** The slow way: a yellow scratch memo lying over the questions, scribbled in pencil, stamped 時間切れ, then pulled away. */
type Tm = { hook: number; stamp: number; start: number; step: number }; // seconds, seconds, frames, frames
const TM: Tm = { hook: HOOK, stamp: 2.1, start: 6, step: 13 };
const TM_AD: Tm = { hook: 2.1, stamp: 1.3, start: 3, step: 8 };
const AD_K = 0.65; // the paper part after the hook plays at 1/0.65 speed in the ad version
/** The ad version of a spec: everything after the hook moved to start at TM_AD.hook and squeezed by AD_K. */
function quick(sp: Spec): Spec {
  const fr = (x: number) => Math.round(s(TM_AD.hook) + (x - s(HOOK)) * AD_K);
  const sec = (x: number) => TM_AD.hook + (x - HOOK) * AD_K;
  return {
    ...sp,
    writes: sp.writes.map((w) => ({ ...w, a: fr(w.a), b: fr(w.b) })),
    boxes: sp.boxes?.map((q) => ({ ...q, a: fr(q.a), b: fr(q.b) })),
    arcs: sp.arcs?.map((q) => ({ ...q, a: fr(q.a), b: fr(q.b) })),
    caps: sp.caps.map(([a, n, z]) => [sec(a), n, z] as [number, ReactNode, number]),
    maru: sec(sp.maru), book: sec(sp.book), end: sec(sp.end),
  };
}
function Memo({ lines, tm = TM }: { lines: string[]; tm?: Tm }) {
  const f = useCurrentFrame();
  const out = interpolate(f, [s(tm.hook - 0.1), s(tm.hook + 0.35)], [0, 1], clamp);
  if (out >= 1) return null;
  const stampAt = s(tm.stamp);
  return (
    <div style={{ position: "absolute", left: 84, top: 528, width: 900, height: 452, background: "#f6efcf", borderRadius: 6, boxShadow: "0 16px 36px rgba(0,0,0,0.3)", transform: `translateX(${-out * out * 1300}px) rotate(${1.4 - out * 8}deg)`, padding: "30px 40px" }}>
      {lines.map((l, i) => {
        const at = tm.start + i * tm.step;
        const p = interpolate(f, [at, at + 12], [0, 100], clamp);
        return <div key={i} style={{ fontFamily: HANDF, fontWeight: 600, fontSize: 46, lineHeight: 1.9, color: "#5d6169", whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% 0)` }}>{l}</div>;
      })}
      {f >= stampAt && (
        <div style={{ position: "absolute", right: 50, top: 150, border: `10px solid ${RED}`, color: RED, borderRadius: 16, padding: "0 30px", fontFamily: G, fontWeight: 700, fontSize: 104, background: "rgba(255,255,255,0.72)", transform: `rotate(-9deg) scale(${interpolate(f, [stampAt, stampAt + 6], [2.2, 1], clamp)})`, opacity: inn(f, stampAt, 3) }}>時間切れ</div>
      )}
    </div>
  );
}

function Paper({ sp, tm = TM }: { sp: Spec; tm?: Tm }) {
  const f = useCurrentFrame();
  const pen = penFrom(strokesOf(sp), f);
  const shake = { x: Math.sin(f / 23) * 3 + Math.sin(f / 7.3) * 1.2, y: Math.cos(f / 19) * 3, r: Math.sin(f / 41) * 0.25 };
  const MARU = s(sp.maru);
  const circled = sp.writes.filter((q) => q.maru);
  const hit = circled.some((q) => f >= q.b && f < q.b + 7) ? Math.sin(f * 2.6) * 9 : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 1080, overflow: "hidden", background: "#b9bcc2" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x + hit}px, ${shake.y}px) rotate(${-1.8 + shake.r}deg) scale(1.08)` }}>
        <Img src={staticFile("last15/paper.jpg")} style={{ position: "absolute", left: -160, top: -160, width: 1400, height: 1400 }} />
        {sp.printed}
        {sp.extra?.(f)}
        {sp.writes.map((q, i) => <Written key={i} text={q.text} at={q.a} to={q.b} x={q.x} y={q.y} size={q.size} />)}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1080}>
          {(sp.boxes ?? []).map((q, i) => {
            const p = interpolate(f, [q.a, q.b], [0, 1], clamp);
            return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} rx={6} fill="none" stroke={PEN} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 0.92 : 0} />;
          })}
          {(sp.arcs ?? []).map((q, i) => {
            const p = interpolate(f, [q.a, q.b], [0, 1], clamp);
            const [x1, y1, cx, cy, x2, y2] = q.p;
            const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
            return (
              <g key={i} opacity={p > 0 ? 0.92 : 0}>
                <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} fill="none" stroke={PEN} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
                {p >= 1 && <polygon points="0,0 -20,-9 -20,9" fill={PEN} transform={`translate(${x2},${y2}) rotate(${ang})`} />}
              </g>
            );
          })}
          {circled.map((q, i) => {
            const p = interpolate(f, [MARU + i * 10, MARU + i * 10 + 8], [0, 1], clamp);
            const cx = q.x + q.w / 2, cy = q.y + q.size * 0.54;
            return <ellipse key={i} cx={cx} cy={cy} rx={q.w / 2 + 34} ry={q.w > 250 ? q.size * 0.82 : q.size * 0.58} fill="none" stroke={RED} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" opacity={p > 0 ? 0.9 : 0} transform={`rotate(${q.w > 250 ? -1.5 : -5} ${cx} ${cy})`} />;
          })}
        </svg>
        <Memo lines={sp.memo} tm={tm} />
        {circled.map((q, i) => {
          const d = f - q.b;
          if (d < 0 || d > 16) return null;
          const sc = interpolate(d, [0, 5, 16], [0.3, 1.25, 1], clamp);
          return (
            <div key={i} style={{ position: "absolute", left: q.x + q.w + 16, top: q.y - 58, transform: `scale(${sc}) rotate(-10deg)`, opacity: interpolate(d, [10, 16], [1, 0], clamp) }}>
              <svg width={170} height={130} viewBox="-85 -65 170 130">
                <polygon points={Array.from({ length: 20 }, (_, j) => { const r = j % 2 ? 36 : 64; const t = (j * Math.PI) / 10; return `${(Math.cos(t) * r * 1.3).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`; }).join(" ")} fill={YEL} stroke={RED} strokeWidth={5} />
                <text x={0} y={13} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={38} fill={RED}>HIT!</text>
              </svg>
            </div>
          );
        })}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: inn(f, s(tm.hook + 0.2), 8) }} width={1080} height={1080}>
          <Pen {...pen} />
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 110px rgba(0,0,0,0.16)" }} />
    </div>
  );
}

function TopText({ sp, tm = TM }: { sp: Spec; tm?: Tm }) {
  const f = useCurrentFrame();
  const all: [number, ReactNode, number][] = [
    [0, sp.hook, 84],
    ...sp.caps,
    [sp.maru, <>白紙のはずが、<Y>全問正解！</Y></>, 80],
    [sp.end + 99, null, 0],
  ];
  const i = all.findIndex((c, j) => f >= s(c[0]) && f < s(all[j + 1]?.[0] ?? 1e9));
  if (i < 0 || !all[i][1]) return null;
  const p = pop(f, s(all[i][0]), 13);
  const jolt = i === 0 && f >= s(tm.stamp) && f < s(tm.stamp) + 8 ? Math.sin(f * 2.4) * 7 : 0; // the stamp lands
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 186, height: 214, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: all[i][2], lineHeight: 1.25, color: "#fff", transform: `translateX(${jolt}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ whiteSpace: "nowrap" }}>{all[i][1]}</div>
    </div>
  );
}

// ------------------------------------------------------------ the boss: the last 大問 as a paper monster
function Boss({ n, mood = "angry", size = 520 }: { n: number; mood?: "angry" | "hit" | "dead"; size?: number }) {
  const eye = (cx: number) =>
    mood === "dead" ? (
      <g stroke={INK} strokeWidth={12} strokeLinecap="round"><line x1={cx - 26} y1={184} x2={cx + 26} y2={236} /><line x1={cx + 26} y1={184} x2={cx - 26} y2={236} /></g>
    ) : mood === "hit" ? (
      <path d={cx < 200 ? `M${cx - 30},186 L${cx + 24},210 L${cx - 30},234` : `M${cx + 30},186 L${cx - 24},210 L${cx + 30},234`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <g>
        <circle cx={cx} cy={212} r={34} fill="#fff" stroke={INK} strokeWidth={6} />
        <circle cx={cx + (cx < 200 ? 8 : -8)} cy={218} r={15} fill={RED} />
        <line x1={cx - 44} y1={cx < 200 ? 150 : 186} x2={cx + 44} y2={cx < 200 ? 186 : 150} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      </g>
    );
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
      <polygon points="20,10 320,10 380,70 380,490 20,490" fill="#fbfbfd" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <polygon points="320,10 320,70 380,70" fill="#d3d7de" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={48} y={40} width={176} height={60} rx={8} fill={INK} />
      <text x={136} y={85} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={44} fill="#fff">大問 {n}</text>
      {eye(128)}{eye(272)}
      {mood === "dead" ? (
        <path d="M130,340 Q200,300 270,340" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      ) : (
        <polygon points="96,310 130,350 164,310 198,350 232,310 266,350 304,310 304,372 96,372" fill={mood === "hit" ? "#fff" : RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      )}
      {[410, 440, 470].map((y, i) => <rect key={y} x={60} y={y - 6} width={[250, 280, 180][i]} height={12} rx={6} fill="#c3c8d0" />)}
    </svg>
  );
}

/** RPG message window with a typewriter line. */
function MsgBox({ lines, y = 1528 }: { lines: [number, string][]; y?: number }) {
  const f = useCurrentFrame();
  const cur = [...lines].reverse().find((l) => f >= l[0]);
  if (!cur) return null;
  const n = Math.floor((f - cur[0]) * 1.4) + 1;
  return (
    <div style={{ position: "absolute", left: 50, right: 170, top: y, height: 104, background: "rgba(0,0,0,0.92)", border: "5px solid #fff", borderRadius: 14, boxShadow: "0 0 0 4px #000", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: G, fontWeight: 700, fontSize: 40, color: "#fff", whiteSpace: "nowrap" }}>
      {[...cur[1]].slice(0, n).join("")}
      <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, marginLeft: 8, color: YEL }}>▼</span>
    </div>
  );
}

/** Boss name + HP bar in the top bar; each answered 小問 takes a third. */
function Hud({ sp, ad }: { sp: Spec; ad?: boolean }) {
  const f = useCurrentFrame();
  const hits = sp.writes.filter((q) => q.maru).map((q) => q.b);
  const hp = hits.reduce((v, at, i) => v - interpolate(f, [at, at + 10], [0, 1 / hits.length], clamp) * (i < hits.length ? 1 : 0), 1);
  const justHit = hits.some((at) => f >= at && f < at + 9);
  const mood = hp < 0.02 ? "dead" : justHit ? "hit" : "angry";
  const col = hp > 0.6 ? "#3fbf6b" : hp > 0.3 ? YEL : RED;
  return (
    <div style={{ position: "absolute", left: ad ? 158 : 44, top: ad ? 62 : 96, display: "flex", alignItems: "center", gap: 18, transform: `translateX(${justHit ? Math.sin(f * 2.6) * 8 : 0}px)` }}>
      <div style={{ transform: `rotate(${mood === "dead" ? 18 : -4}deg)` }}><Boss n={sp.n} mood={mood} size={74} /></div>
      <div>
        <div style={{ fontFamily: G, fontWeight: 700, fontSize: 30, color: "#fff" }}>ラスボス　大問{sp.n}　<span style={{ color: col }}>HP</span></div>
        <div style={{ width: ad ? 560 : 640, height: 26, background: "#2a2f3a", border: "4px solid #fff", borderRadius: 14, marginTop: 6, overflow: "hidden" }}>
          <div style={{ width: `${Math.max(0, hp) * 100}%`, height: "100%", background: col }} />
        </div>
        {ad && <div style={{ fontFamily: G, fontWeight: 700, fontSize: 27, color: YEL, marginTop: 8, whiteSpace: "nowrap" }}>『最後の15分、最初の一手。』{sp.sub}</div>}
      </div>
    </div>
  );
}

const Sx = ({ at, src, volume = 0.5, dir = "sfx8" }: { at: number; src: string; volume?: number; dir?: string }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={70} layout="none"><Audio src={staticFile(`last15/${dir}/${src}.wav`)} volume={volume * 0.7} /></Sequence>
);

// ------------------------------------------------------------ opening: あと30日 → 最後の2つの大問 → ラスボス出現
function Opening({ sp }: { sp: Spec }) {
  const f = useCurrentFrame();
  const B2 = s(2.3), B2b = s(4.5), B3 = s(6.5);
  const day = Math.round(interpolate(f, [4, 38], [99, 30], clamp));
  const slam = pop(f, 38, 9);
  const rows = ["大問1", "大問2", "大問3", "大問4", "大問5", "大問6"];
  const flash = interpolate(f, [B3 - 3, B3, B3 + 10], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {f < B2 && (
        <AbsoluteFill style={{ transform: `translate(${f >= 38 && f < 46 ? Math.sin(f * 3) * 12 : 0}px, 0)` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 76, color: "#fff", opacity: inn(f, 0, 6) }}>中学入試まで、</div>
          <div style={{ position: "absolute", left: 230, top: 420, width: 620, height: 700, background: "#fff", borderRadius: 28, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `scale(${0.86 + 0.14 * slam}) rotate(${-3 + 3 * slam}deg)` }}>
            <div style={{ height: 150, background: RED, display: "grid", placeItems: "center", fontFamily: G, fontWeight: 700, fontSize: 84, color: "#fff" }}>あと</div>
            <div style={{ fontFamily: G, fontWeight: 700, fontSize: 400, lineHeight: 1.1, textAlign: "center", color: K.ink, filter: f < 38 ? "blur(3px)" : "none" }}>{day}</div>
            <div style={{ position: "absolute", right: 40, bottom: 30, fontFamily: G, fontWeight: 700, fontSize: 90, color: K.ink }}>日</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 92, color: YEL, transform: `scale(${pop(f, 44, 9)})` }}>最後の1か月の作戦。</div>
        </AbsoluteFill>
      )}
      {f >= B2 && f < B3 && (
        <AbsoluteFill>
          {f < B2b ? (
            <div style={{ position: "absolute", left: 30, right: 30, top: 190, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 84, lineHeight: 1.3, color: "#fff", transform: `scale(${0.85 + 0.15 * pop(f, B2, 12)})` }}>基礎は、<br /><span style={{ color: "#6fd08c" }}>もう広げない。</span></div>
          ) : (
            <div style={{ position: "absolute", left: 30, right: 30, top: 190, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 84, lineHeight: 1.3, color: "#fff", transform: `scale(${0.85 + 0.15 * pop(f, B2b, 9)})` }}><Y>最後の2つの大問</Y>に<br />集中する。</div>
          )}
          <div style={{ position: "absolute", left: 130, top: 520, width: 820, background: "#fff", borderRadius: 12, padding: "24px 36px 30px", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - pop(f, B2, 14)) * 500}px) rotate(-1.5deg)`, fontFamily: G, color: K.ink }}>
            <div style={{ fontSize: 40, fontWeight: 700, borderBottom: `4px solid ${K.ink}`, paddingBottom: 10 }}>算数　解答用紙</div>
            {rows.map((r, i) => {
              const last = i >= 4;
              const at = B2 + 12 + i * 4;
              const on = f >= B2b;
              const glow = last && on ? 0.5 + 0.5 * Math.sin((f - B2b) / 3) : 0;
              return (
                <div key={r} style={{ display: "flex", alignItems: "center", height: last ? 150 : 84, borderBottom: "2px solid #dfe4ea", background: last ? (on ? `rgba(216,55,43,${0.1 + glow * 0.22})` : "transparent") : f >= B2 + 34 ? "rgba(63,191,107,0.16)" : "transparent", margin: "0 -36px", padding: "0 36px", opacity: !last && on ? 0.45 : 1 }}>
                  <div style={{ width: 150, fontSize: 36, fontWeight: 700, color: last && on ? RED : K.ink }}>{r}</div>
                  <div style={{ flex: 1, fontSize: 32, fontWeight: 700, color: "#2f9e6a", opacity: !last ? inn(f, B2 + 34, 6) : 0 }}>{i === 1 ? "基礎：ここは取れている" : ""}</div>
                  {!last && f >= at && <div style={{ width: 62, height: 62, border: `7px solid ${RED}`, borderRadius: "50%", transform: `scale(${pop(f, at, 9)})` }} />}
                  {last && on && <div style={{ fontSize: 60, fontWeight: 700, color: RED, transform: `scale(${pop(f, B2b + 4 + (i - 4) * 5, 9)})` }}>白紙…？</div>}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 68, color: "#fff", opacity: inn(f, B2b + 16, 6), transform: `scale(${pop(f, B2b + 16, 10)})` }}>合否は、<span style={{ color: RED }}>ここで決まる。</span></div>
        </AbsoluteFill>
      )}
      {f >= B3 && (
        <AbsoluteFill style={{ background: "#1a0f2e" }}>
          <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 1.5}deg at 50% 46%, rgba(216,55,43,0.28) 0deg 9deg, transparent 9deg 18deg)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 104, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, B3 + 4, 8)}) rotate(-3deg)` }}>ラスボス出現！</div>
          <div style={{ position: "absolute", left: 230, top: 400, transform: `translateY(${(1 - pop(f, B3 + 2, 8)) * -900 + Math.sin(f / 4) * 14}px) rotate(${Math.sin(f / 6) * 3}deg)` }}>
            <Boss n={sp.n} size={620} />
          </div>
          <MsgBox y={1320} lines={[[B3 + 16, `ラスボス「大問${sp.n}」が あらわれた！`]]} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      {[6, 12, 18, 24, 30].map((t) => <Sx key={t} at={t} src="tick" volume={0.4} />)}
      <Sx at={38} src="hit" volume={0.55} />
      <Sx at={B2} src="whoosh" volume={0.4} />
      {[0, 1, 2, 3].map((i) => <Sx key={i} at={B2 + 12 + i * 4} src="pop" volume={0.3} />)}
      <Sx at={B2 + 34} src="chime" volume={0.35} />
      <Sx at={B2b} src="hit" volume={0.45} />
      <Sx at={B3 - 26} src="riser" volume={0.5} />
      <Sx at={B3} src="hit" volume={0.6} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ ending: boss down → key message → the big book on Amazon
/** `intro` replaces the boss-down beat (first 1.9 s) and `dir` the sound set, so other Shorts can share the strategy + big-book ending. */
export function Ending({ sp, intro, dir = "sfx8" }: { sp: { n: number }; intro?: ReactNode; dir?: string }) {
  const f = useCurrentFrame();
  const E2 = s(1.9), E3 = s(5.4);
  const conf = Array.from({ length: 46 }, (_, i) => ({ x: (i * 197) % 1080, d: (i * 7) % 30, c: [YEL, K.orange, "#3fbf6b", "#fff", "#6aa8ff"][i % 5], r: (i * 53) % 360, w: 16 + (i % 4) * 8 }));
  const bookP = pop(f, E3 + 2, 9);
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {f < E2 && intro}
      {f < E2 && !intro && (
        <AbsoluteFill style={{ background: "#1a0f2e" }}>
          <div style={{ position: "absolute", left: 230, top: 430, transform: `translateY(${interpolate(f, [0, E2], [0, 1500], clamp) ** 1}px) rotate(${f * 9}deg) scale(${interpolate(f, [0, E2], [1, 0.5], clamp)})` }}><Boss n={sp.n} mood="dead" size={620} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 120, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 2, 7)}) rotate(-3deg)` }}>大問{sp.n}、撃破！</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 64, color: "#fff", opacity: inn(f, 14, 6) }}>(1)(2)(3) 全問正解</div>
          {conf.map((c, i) => <div key={i} style={{ position: "absolute", left: c.x, top: -40 + (f - c.d) * 26, width: c.w, height: c.w * 0.6, background: c.c, transform: `rotate(${c.r + f * 14}deg)`, opacity: f > c.d ? 1 : 0 }} />)}
        </AbsoluteFill>
      )}
      {f >= E2 && f < E3 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 40, right: 40, top: 300, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
            <div style={{ display: "inline-block", fontSize: 54, background: RED, padding: "8px 36px", borderRadius: 60, opacity: inn(f, E2, 6) }}>最後の1か月の作戦</div>
            <div style={{ fontSize: 86, lineHeight: 1.3, marginTop: 70, opacity: inn(f, E2 + 12, 5), transform: `scale(${0.8 + 0.2 * pop(f, E2 + 12, 9)})` }}>基礎は、<span style={{ color: "#6fd08c" }}>もう広げない。</span></div>
            <div style={{ fontSize: 92, lineHeight: 1.3, marginTop: 50, opacity: inn(f, E2 + 38, 5), transform: `scale(${0.8 + 0.2 * pop(f, E2 + 38, 9)})` }}><Y>最後の2つの大問</Y>に<br />集中する。</div>
            <div style={{ fontSize: 84, lineHeight: 1.3, marginTop: 60, color: YEL, whiteSpace: "nowrap", transform: `scale(${pop(f, E2 + 68, 8)}) rotate(-2deg)` }}>最初の一手で、取れる。</div>
          </div>
        </AbsoluteFill>
      )}
      {f >= E3 && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 41%, rgba(243,207,91,0.16) 0deg 10deg, transparent 10deg 20deg)` }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 41%, transparent 30%, ${K.night} 78%)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 60, color: "#fff", opacity: inn(f, E3 + 10, 8) }}>最後の2つの大問、<Y>この一冊で。</Y></div>
          <div style={{ position: "absolute", left: 200, top: 270, transform: `scale(${0.2 + 0.8 * bookP}) rotate(${(1 - bookP) * -14}deg)` }}>
            <Cover w={680} style={{ boxShadow: "0 50px 110px rgba(0,0,0,0.7), 0 0 0 3px rgba(255,255,255,0.14)" }} />
            <div style={{ position: "absolute", left: 566, top: 372, width: 200, height: 200, borderRadius: "50%", background: RED, border: "8px solid #fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: G, fontWeight: 700, color: "#fff", transform: `rotate(10deg) scale(${pop(f, E3 + 20, 8)})`, boxShadow: "0 14px 30px rgba(0,0,0,0.5)" }}>
              <div style={{ fontSize: 34 }}>シリーズ</div>
              <div style={{ fontSize: 66, lineHeight: 1.05 }}>第1巻</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1268, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <div style={{ transform: `scale(${pop(f, E3 + 30, 8)})` }}><Chip style={{ fontSize: 78, padding: "16px 60px", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>Amazonで発売中</Chip></div>
            <div style={{ opacity: inn(f, E3 + 44, 8) }}><SearchPill q="最後の15分 最初の一手" scale={1.1} /></div>
            <div style={{ fontFamily: G, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,0.85)", opacity: inn(f, E3 + 56, 8) }}>全12章・動画解説つき　小5・小6</div>
          </div>
        </AbsoluteFill>
      )}
      <Sx at={0} src="hit" volume={0.6} dir={dir} />
      <Sx at={4} src="chime" volume={0.5} dir={dir} />
      <Sx at={E2} src="whoosh" volume={0.4} dir={dir} />
      <Sx at={E2 + 38} src="pop" volume={0.5} dir={dir} />
      <Sx at={E2 + 68} src="hit" volume={0.5} dir={dir} />
      <Sx at={E3 - 20} src="riser" volume={0.45} dir={dir} />
      <Sx at={E3 + 2} src="hit" volume={0.5} dir={dir} />
      <Sx at={E3 + 30} src="chime" volume={0.55} dir={dir} />
    </AbsoluteFill>
  );
}


// ------------------------------------------------------------ ad ending (8 s): boss down → the strategy → both books on Amazon
export const Cover2 = ({ w, style }: { w: number; style?: CSSProperties }) => (
  <Img src={staticFile("last15/cover2.jpg")} style={{ width: w, height: (w * 2034) / 1440, borderRadius: 8, boxShadow: "0 40px 90px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.1)", ...style }} />
);
/** Small Book 1 cover in the top-left corner, on screen from frame 0 to the ending. */
export const CornerBook = () => (
  <div style={{ position: "absolute", left: 30, top: 58, transform: "rotate(-4deg)" }}>
    <Cover w={112} style={{ borderRadius: 5, boxShadow: "0 10px 24px rgba(0,0,0,0.55), 0 0 0 3px #fff" }} />
  </div>
);
export function AdEnding({ sp, intro, dir = "sfx8" }: { sp: { n: number }; intro?: ReactNode; dir?: string }) {
  const f = useCurrentFrame();
  const E2 = s(1.2), E3 = s(AD_BOOKAT);
  const conf = Array.from({ length: 46 }, (_, i) => ({ x: (i * 197) % 1080, d: (i * 7) % 24, c: [YEL, K.orange, "#3fbf6b", "#fff", "#6aa8ff"][i % 5], r: (i * 53) % 360, w: 16 + (i % 4) * 8 }));
  const b1 = pop(f, E3 + 2, 9), b2 = pop(f, E3 + 12, 9);
  const label = (at: number): CSSProperties => ({ fontFamily: G, fontWeight: 700, color: "#fff", textAlign: "center", opacity: inn(f, at, 6), transform: `scale(${0.85 + 0.15 * pop(f, at, 9)})` });
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {f < E2 && intro}
      {f < E2 && !intro && (
        <AbsoluteFill style={{ background: "#1a0f2e" }}>
          <div style={{ position: "absolute", left: 230, top: 430, transform: `translateY(${interpolate(f, [0, E2], [0, 1300], clamp)}px) rotate(${f * 11}deg) scale(${interpolate(f, [0, E2], [1, 0.5], clamp)})` }}><Boss n={sp.n} mood="dead" size={620} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 120, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 1, 6)}) rotate(-3deg)` }}>大問{sp.n}、撃破！</div>
          {conf.map((c, i) => <div key={i} style={{ position: "absolute", left: c.x, top: -40 + (f - c.d) * 34, width: c.w, height: c.w * 0.6, background: c.c, transform: `rotate(${c.r + f * 14}deg)`, opacity: f > c.d ? 1 : 0 }} />)}
        </AbsoluteFill>
      )}
      {f >= E2 && f < E3 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 420, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
          <div style={{ display: "inline-block", fontSize: 54, background: RED, padding: "8px 36px", borderRadius: 60 }}>入試直前の作戦</div>
          <div style={{ fontSize: 86, lineHeight: 1.3, marginTop: 70, opacity: inn(f, E2 + 6, 5), transform: `scale(${0.8 + 0.2 * pop(f, E2 + 6, 8)})` }}>基礎は、<span style={{ color: "#6fd08c" }}>もう広げない。</span></div>
          <div style={{ fontSize: 92, lineHeight: 1.3, marginTop: 50, opacity: inn(f, E2 + 24, 5), transform: `scale(${0.8 + 0.2 * pop(f, E2 + 24, 8)})` }}><Y>最後の2つの大問</Y>に<br />集中する。</div>
        </div>
      )}
      {f >= E3 && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 36%, rgba(243,207,91,0.16) 0deg 10deg, transparent 10deg 20deg)` }} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, transparent 30%, ${K.night} 78%)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 64, color: "#fff", opacity: inn(f, E3 + 6, 8) }}>最後の2つの大問、<Y>この2冊で。</Y></div>
          <div style={{ position: "absolute", left: 590, top: 306, transform: `translateX(${(1 - b2) * 500}px) rotate(${6 - (1 - b2) * 10}deg)` }}><Cover2 w={424} /></div>
          <div style={{ position: "absolute", left: 76, top: 250, transform: `scale(${0.2 + 0.8 * b1}) rotate(${-5 + (1 - b1) * -12}deg)` }}><Cover w={500} style={{ boxShadow: "0 50px 110px rgba(0,0,0,0.75), 0 0 0 3px rgba(255,255,255,0.14)" }} /></div>
          <div style={{ position: "absolute", left: 40, width: 520, top: 984, ...label(E3 + 16) }}>
            <div style={{ display: "inline-block", fontSize: 34, background: RED, padding: "4px 22px", borderRadius: 40 }}>第1巻</div>
            <div style={{ fontSize: 46, marginTop: 10 }}>48題で<Y>解き方</Y>を学ぶ</div>
          </div>
          <div style={{ position: "absolute", left: 540, width: 520, top: 984, ...label(E3 + 26) }}>
            <div style={{ display: "inline-block", fontSize: 34, background: "#2f9e6a", padding: "4px 22px", borderRadius: 40 }}>第2巻</div>
            <div style={{ fontSize: 46, marginTop: 10 }}>実践100題で<Y>解き切る</Y></div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1160, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <div style={{ transform: `scale(${pop(f, E3 + 38, 8)})` }}><Chip style={{ fontSize: 76, padding: "14px 60px", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>Amazonで発売中</Chip></div>
            <div style={{ opacity: inn(f, E3 + 50, 8) }}><SearchPill q="最後の15分 最初の一手" scale={1.05} /></div>
            <div style={{ fontFamily: G, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,0.85)", opacity: inn(f, E3 + 60, 8) }}>第1巻は全12章・動画解説つき　小5・小6</div>
          </div>
        </AbsoluteFill>
      )}
      <Sx at={0} src="hit" volume={0.6} dir={dir} />
      <Sx at={3} src="chime" volume={0.5} dir={dir} />
      <Sx at={E2} src="whoosh" volume={0.4} dir={dir} />
      <Sx at={E2 + 24} src="pop" volume={0.5} dir={dir} />
      <Sx at={E3 - 20} src="riser" volume={0.45} dir={dir} />
      <Sx at={E3 + 2} src="hit" volume={0.5} dir={dir} />
      <Sx at={E3 + 12} src="pop" volume={0.45} dir={dir} />
      <Sx at={E3 + 38} src="chime" volume={0.55} dir={dir} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ fast opening (2.8 s): the boss is there on frame 0 and asks the question
function FastOpening({ sp, ad }: { sp: Spec; ad?: boolean }) {
  const f = useCurrentFrame();
  const end = s(FAST_OPEN);
  const flash = interpolate(f, [end - 4, end], [0, 1], clamp); // frame 0 stays crisp: it is the first thing a scroller sees
  return (
    <AbsoluteFill style={{ background: "#1a0f2e" }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 1.5}deg at 50% 62%, rgba(216,55,43,0.28) 0deg 9deg, transparent 9deg 18deg)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 28px", borderRadius: 40 }}>中学入試　最後の大問</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 24px", borderRadius: 40 }}>{ad ? "入試直前" : "あと30日"}</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 250, transform: `scale(${0.9 + 0.1 * pop(f, 0, 9)}) rotate(-1.5deg)` }}>
        <div style={{ background: "#fff", borderRadius: 36, border: `8px solid ${K.ink}`, padding: "30px 20px 34px", textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 88, lineHeight: 1.28, color: K.ink, boxShadow: "0 18px 0 rgba(0,0,0,0.35)" }}>{sp.q}</div>
        <svg width={120} height={70} style={{ position: "absolute", left: 420, bottom: -58 }}><polygon points="10,0 110,0 60,64" fill="#fff" stroke={K.ink} strokeWidth={8} strokeLinejoin="round" /><rect x={12} y={-6} width={96} height={12} fill="#fff" /></svg>
      </div>
      <div style={{ position: "absolute", left: 270, top: 640, transform: `translateY(${Math.sin(f / 4) * 12}px) rotate(${Math.sin(f / 6) * 3}deg) scale(${0.94 + 0.06 * pop(f, 0, 8)})` }}>
        <Boss n={sp.n} size={540} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1335, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 108, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 30, 8)}) rotate(-3deg)` }}>一手で倒せる？</div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Sx at={0} src="hit" volume={0.6} />
      <Sx at={30} src="pop" volume={0.5} />
      <Sx at={end - 16} src="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
}

export function PaperShort({ k, fast, ad }: PaperProps) {
  useBookFonts();
  if (ad) return <AdShort k={k} />;
  const sp = SPECS[k];
  const open = s(openLen(fast)), mid = s(midLen(sp)), total = open + mid + s(END);
  const MARU = s(sp.maru);
  const answers = sp.writes.filter((q) => q.maru);
  const msgs: [number, string][] = [
    [4, `こうげき「${sp.slow}」！`],
    [s(2.1), "ミス！　時間切れ…"],
    [s(HOOK + 0.2), "ひっさつ「最初の一手」！"],
    ...answers.map((q, i) => [q.b, i === 0 ? "(1) に命中！" : i === answers.length - 1 ? `(${i + 1}) にも命中！ 全問正解！` : `(${i + 1}) にも命中！`] as [number, string]),
    [MARU + 34, `ラスボス「大問${sp.n}」を たおした！`],
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={open}>{fast ? <FastOpening sp={sp} /> : <Opening sp={sp} />}</Sequence>
      <Sequence from={open} durationInFrames={mid}>
        <AbsoluteFill style={{ background: "#000" }}>
          <Paper sp={sp} />
          <Hud sp={sp} />
          <TopText sp={sp} />
          <MsgBox lines={msgs} />
          <Sx at={s(2.1)} src="hit" volume={0.45} />
          <Sx at={s(HOOK - 0.1)} src="whoosh" volume={0.4} />
          {answers.map((q, i) => <Sx key={`h${i}`} at={q.b} src="hit" volume={0.5} />)}
          {answers.map((_, i) => <Sx key={`p${i}`} at={MARU + i * 10} src="pop" volume={0.4} />)}
          <Sx at={MARU + answers.length * 10} src="chime" volume={0.5} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={open + mid}><Ending sp={sp} /></Sequence>
      <Audio src={staticFile(`last15/chip_${k}${fast ? "_fast" : ""}.wav`)} volume={(fr: number) => 0.5 * interpolate(fr, [0, 6], [0, 1], clamp) * (fr >= open && fr < open + mid ? 0.72 : 1)} />
    </AbsoluteFill>
  );
}

/** The ~25 s paid version: same boss fight, faster, with the book in the corner from frame 0 and both books at the end. */
function AdShort({ k }: { k: PaperProps["k"] }) {
  const sp = quick(SPECS[k]);
  const tm = TM_AD;
  const open = s(FAST_OPEN), mid = s(adMid(SPECS[k]));
  const MARU = s(sp.maru);
  const answers = sp.writes.filter((q) => q.maru);
  const msgs: [number, string][] = [
    [3, `こうげき「${sp.slow}」！`],
    [s(tm.stamp), "ミス！　時間切れ…"],
    [s(tm.hook + 0.2), "ひっさつ「最初の一手」！"],
    ...answers.map((q, i) => [q.b, i === 0 ? "(1) に命中！" : i === answers.length - 1 ? `(${i + 1}) にも命中！ 全問正解！` : `(${i + 1}) にも命中！`] as [number, string]),
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={open}><FastOpening sp={sp} ad /><CornerBook /></Sequence>
      <Sequence from={open} durationInFrames={mid}>
        <AbsoluteFill style={{ background: "#000" }}>
          <Paper sp={sp} tm={tm} />
          <Hud sp={sp} ad />
          <CornerBook />
          <TopText sp={sp} tm={tm} />
          <MsgBox lines={msgs} />
          <Sx at={s(tm.stamp)} src="hit" volume={0.45} />
          <Sx at={s(tm.hook - 0.1)} src="whoosh" volume={0.4} />
          {answers.map((q, i) => <Sx key={`h${i}`} at={q.b} src="hit" volume={0.5} />)}
          {answers.map((_, i) => <Sx key={`p${i}`} at={MARU + i * 10} src="pop" volume={0.4} />)}
          <Sx at={MARU + answers.length * 10} src="chime" volume={0.5} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={open + mid}><AdEnding sp={sp} /></Sequence>
      <Audio src={staticFile(`last15/chip_${k}_ad.wav`)} volume={(fr: number) => 0.5 * interpolate(fr, [0, 6], [0, 1], clamp) * (fr >= open && fr < open + mid ? 0.72 : 1)} />
    </AbsoluteFill>
  );
}
