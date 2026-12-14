import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cover, G, HANDF, clamp, inn, pop, s, useBookFonts } from "./kit";
import { INK, PEN, Pen, Written, penFrom, type Stroke } from "./TrickShort";

/**
 * Pen-on-paper Shorts taken straight from the published book (1080×1920, music only): a real 大問 printed on
 * the sheet, the blue pen makes the chapter's 最初の一手 and (1)(2)(3) fall in seconds, a red pen circles the
 * answers, the book lands on the paper. One spec per problem:
 *   stairs = 第5章 例題3 (1段か2段ずつ上る階段)   clock = 第8章 例題3 (3時からの時計の針)
 *   cut    = 第12章 例題1 (ななめに切った四角柱)
 */
export type PaperProps = { k: "stairs" | "clock" | "cut" };
const RED = "#d8372b";
const YEL = "#f3cf5b";
type W = { text: string; x: number; y: number; size: number; a: number; b: number; w: number; maru?: boolean };
type Box = { x: number; y: number; w: number; h: number; a: number; b: number };
const em = (t: string) => [...t].reduce((n, ch) => n + (/[0-9().]/.test(ch) ? 0.6 : ch === " " ? 0.3 : ch === "°" ? 0.45 : 1), 0);
const wr = (text: string, x: number, y: number, size: number, a: number, d: number, maru = false): W => ({ text, x, y, size, a: s(a), b: s(a + d), w: em(text) * size, maru });
const Y = ({ children }: { children: ReactNode }) => <span style={{ color: YEL }}>{children}</span>;
const P = (t: ReactNode, x: number, y: number, size = 42, color = INK, weight = 400) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: G, fontWeight: weight, fontSize: size, lineHeight: 1.15, color, opacity: 0.93, whiteSpace: "nowrap" }}>{t}</div>
);
const Tag = ({ n }: { n: number }) => <div style={{ position: "absolute", left: 110, top: 34, background: INK, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 34, padding: "4px 20px", borderRadius: 6 }}>大問 {n}</div>;

type Spec = {
  printed: ReactNode;
  writes: W[];
  boxes?: Box[];
  caps: [number, ReactNode, number][]; // [start second, text, size] — each runs until the next
  maru: number; // second the red circles start
  maruCap: ReactNode;
  book: number; // second the book lands
  bookAt: [number, number, number]; // x, y, width
  end: number;
  sub: string;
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
  writes: [
    stepNum(1, "1", 3.8), stepNum(2, "2", 4.3),
    wr("1＋2＝3", 110, 186, 44, 4.9, 0.9), stepNum(3, "3", 5.9),
    wr("2＋3＝5", 110, 246, 44, 6.5, 0.9), stepNum(4, "5", 7.5),
    wr("5", 670, 544, 82, 8.1, 0.4, true),
    stepNum(5, "8", 8.9), stepNum(6, "13", 9.4, 0.45), stepNum(7, "21", 10.0, 0.45),
    wr("21", 670, 644, 82, 10.7, 0.5, true),
    ...["1", "2", "3", "0", "3", "3", "6"].map((t, i) => wr(t, 146 + i * 105, 884, 60, 11.9 + i * 0.5 + (i > 3 ? 0.2 : 0), 0.32)),
    wr("6", 716, 744, 82, 15.7, 0.4, true),
  ],
  caps: [[0, <>7段の階段、<br />上り方は何通り？</>, 84], [3.6, <>最初の一手：<Y>前の2つを足す</Y></>, 74], [11.4, <>こわれた段には <Y>0</Y> を書く</>, 78]],
  maru: 16.6, maruCap: <>書き出さずに、<Y>全問正解。</Y></>,
  book: 19.4, bookAt: [868, 560, 146], end: 25.6,
  sub: "第5章「場合の数」より",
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
  printed: (
    <>
      <Tag n={5} />
      <Clock />
      {P("3時ちょうどから考えます。", 480, 112, 38)}
      {P("長針：1分に 6°", 480, 176, 38)}
      {P("短針：1分に 0.5°", 480, 230, 38)}
      {P("(1) 短針は長針より何度先？", 110, 486)}
      {P("(2) 初めて重なるのは何分後？", 110, 606)}
      {P("(3) 初めて一直線になるのは？", 110, 796)}
    </>
  ),
  writes: [
    wr("6−0.5＝5.5°ずつ追いつく", 480, 304, 38, 3.8, 1.4),
    wr("→ 角度×2÷11", 486, 372, 50, 5.4, 1.1),
    wr("90°", 690, 470, 82, 7.9, 0.5, true),
    wr("90×2÷11＝180÷11", 110, 668, 44, 9.0, 1.8),
    wr("16と11分の4", 580, 654, 60, 11.0, 1.0, true),
    wr("(90＋180)×2÷11＝540÷11", 110, 858, 40, 12.8, 2.2),
    wr("49と11分の1", 668, 846, 54, 15.2, 1.0, true),
  ],
  boxes: [{ x: 472, y: 362, w: 380, h: 74, a: s(6.6), b: s(7.1) }],
  caps: [[0, <>3時のあと、長針と短針が<br />重なるのは何分後？</>, 74], [3.6, <>最初の一手：<Y>角度×2÷11</Y></>, 78], [12.4, <>一直線も、<Y>同じ式</Y></>, 84]],
  maru: 16.8, maruCap: <>小数のわり算、<Y>なし。</Y></>,
  book: 19.6, bookAt: [158, 150, 184], end: 25.8,
  sub: "第8章「特殊算」より",
};

// ------------------------------------------------------------ 第12章 例題1：ななめに切った四角柱
const Prism = () => {
  const b: [number, number][] = [[140, 540], [340, 540], [430, 475], [230, 475]];
  const h = [4, 6, 10, 8].map((v) => v * 27);
  const t = b.map(([x, y], i) => [x, y - h[i]] as [number, number]);
  const pts = (p: [number, number][]) => p.map((q) => q.join(",")).join(" ");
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
const CUT: Spec = {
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
  writes: [
    wr("4＋10＝14", 540, 262, 50, 3.8, 1.0),
    wr("6＋8＝14", 540, 334, 50, 5.0, 1.0),
    wr("平均 14÷2＝7", 540, 410, 50, 6.2, 1.2),
    wr("7", 520, 610, 82, 7.7, 0.4, true),
    wr("6×6×7", 110, 786, 46, 8.8, 0.9),
    wr("252", 720, 710, 82, 9.9, 0.7, true),
    wr("6×6×12−252", 110, 926, 46, 11.2, 1.4),
    wr("180", 690, 850, 82, 12.8, 0.7, true),
  ],
  caps: [[0, <>ななめに切った四角柱。<br />体積、出せる？</>, 80], [3.6, <>最初の一手：<Y>向かい合う辺を足す</Y></>, 66], [8.4, <>体積 ＝ <Y>底面積×平均の高さ</Y></>, 70]],
  maru: 14.2, maruCap: <>むずかしい立体が、<Y>3行。</Y></>,
  book: 17.0, bookAt: [176, 236, 190], end: 23.2,
  sub: "第12章「立体の切断と体積」より",
};

const SPECS: Record<PaperProps["k"], Spec> = { stairs: STAIRS, clock: CLOCK, cut: CUT };
export const paperFrames = ({ k }: PaperProps) => s(SPECS[k].end);

function strokesOf(sp: Spec): Stroke[] {
  const ws: Stroke[] = sp.writes.map((q) => ({ a: q.a, b: q.b, pts: [[q.x, q.y + q.size * 0.62], [q.x + q.w, q.y + q.size * 0.62]] as [number, number][], wiggle: true }));
  const bs: Stroke[] = (sp.boxes ?? []).map((q) => ({ a: q.a, b: q.b, pts: [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h], [q.x, q.y]] as [number, number][] }));
  return [...ws, ...bs].sort((p, q) => p.a - q.a);
}

function Paper({ sp }: { sp: Spec }) {
  const f = useCurrentFrame();
  const pen = penFrom(strokesOf(sp), f);
  const shake = { x: Math.sin(f / 23) * 3 + Math.sin(f / 7.3) * 1.2, y: Math.cos(f / 19) * 3, r: Math.sin(f / 41) * 0.25 };
  const MARU = s(sp.maru), BOOK = s(sp.book);
  const bookP = pop(f, BOOK, 15);
  const circled = sp.writes.filter((q) => q.maru);
  return (
    <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 1080, overflow: "hidden", background: "#b9bcc2" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px) rotate(${-1.8 + shake.r}deg) scale(1.08)` }}>
        <Img src={staticFile("last15/paper.jpg")} style={{ position: "absolute", left: -160, top: -160, width: 1400, height: 1400 }} />
        {sp.printed}
        {sp.writes.map((q, i) => <Written key={i} text={q.text} at={q.a} to={q.b} x={q.x} y={q.y} size={q.size} />)}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1080}>
          {(sp.boxes ?? []).map((q, i) => {
            const p = interpolate(f, [q.a, q.b], [0, 1], clamp);
            return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} rx={6} fill="none" stroke={PEN} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 0.92 : 0} />;
          })}
          {circled.map((q, i) => {
            const p = interpolate(f, [MARU + i * 10, MARU + i * 10 + 8], [0, 1], clamp);
            const cx = q.x + q.w / 2, cy = q.y + q.size * 0.54;
            return <ellipse key={i} cx={cx} cy={cy} rx={q.w / 2 + 34} ry={q.w > 250 ? q.size * 0.82 : q.size * 0.58} fill="none" stroke={RED} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" opacity={p > 0 ? 0.9 : 0} transform={`rotate(${q.w > 250 ? -1.5 : -5} ${cx} ${cy})`} />;
          })}
        </svg>
        {f >= BOOK && (
          <div style={{ position: "absolute", left: sp.bookAt[0], top: sp.bookAt[1], transform: `translate(${(1 - bookP) * 420}px, ${(1 - bookP) * -260}px) rotate(${5 + (1 - bookP) * 14}deg)` }}>
            <Cover w={sp.bookAt[2]} style={{ boxShadow: "-12px 18px 34px rgba(0,0,0,0.45)" }} />
          </div>
        )}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1080}>
          <Pen {...pen} />
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 110px rgba(0,0,0,0.16)" }} />
    </div>
  );
}

function TopText({ sp }: { sp: Spec }) {
  const f = useCurrentFrame();
  const all: [number, ReactNode, number][] = [...sp.caps, [sp.maru, sp.maruCap, 80], [sp.book, <>最後の大問は、<br /><Y>最初の一手で決まる。</Y></>, 80], [sp.end + 1, null, 0]];
  const i = all.findIndex((c, j) => f >= s(c[0]) && f < s(all[j + 1]?.[0] ?? 1e9));
  if (i < 0 || !all[i][1]) return null;
  const p = pop(f, s(all[i][0]), 13);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 150, height: 240, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: all[i][2], lineHeight: 1.25, color: "#fff", transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ whiteSpace: "nowrap" }}>{all[i][1]}</div>
    </div>
  );
}

export function PaperShort({ k }: PaperProps) {
  useBookFonts();
  const f = useCurrentFrame();
  const sp = SPECS[k];
  const total = s(sp.end), MARU = s(sp.maru), BOOK = s(sp.book);
  const answers = sp.writes.filter((q) => q.maru);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Paper sp={sp} />
      <TopText sp={sp} />
      <div style={{ position: "absolute", left: 60, right: 150, top: 1548, fontFamily: G, fontWeight: 700, color: "#fff", opacity: inn(f, BOOK + s(1.2), 12) }}>
        <div style={{ fontSize: 30, color: "rgba(255,255,255,0.65)" }}>{sp.sub}</div>
        <div style={{ fontSize: 44, marginTop: 10 }}>『最後の15分、最初の一手。』</div>
      </div>
      <Audio src={staticFile("last15/music_trick.wav")} volume={(fr) => 0.42 * interpolate(fr, [0, 12], [0, 1], clamp) * interpolate(fr, [total - 30, total], [1, 0.5], clamp)} />
      {answers.map((q, i) => <Sequence key={i} from={q.b} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/tap.wav")} volume={0.5} /></Sequence>)}
      {answers.map((_, i) => <Sequence key={i} from={MARU + i * 10} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/pop.wav")} volume={0.4} /></Sequence>)}
      <Sequence from={MARU + answers.length * 10} durationInFrames={60} layout="none"><Audio src={staticFile("last15/sfx/chime.wav")} volume={0.5} /></Sequence>
      <Sequence from={BOOK} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/whoosh.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
}
