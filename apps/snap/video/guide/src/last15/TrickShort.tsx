import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cover, G, HANDF, clamp, inn, pop, s, useBookFonts } from "./kit";

/**
 * "Pen on paper" trick Short (1080×1920, ~28 s, music only — no narration, no ad card).
 * Black bars above and below, a sheet of paper with five printed sums of odd numbers, and a blue pen that
 * solves each one the same way: box the terms → count them → 個数×個数. The repetition is the hook.
 * The book only appears in the last seconds, laid on the paper (第3章 規則性: 「まず個数を数える」).
 */
export const PEN = "#2337a8";
export const INK = "#33363b";
const DIG = 44, OP = 60, FS = 72; // printed cell widths / font size
const X0 = 110;

type Row = { tokens: string[]; y: number; note: string; noteW: number; ans: string; t: number; slow?: number };
const ROWS: Row[] = [
  { tokens: ["1", "＋", "3", "＋", "5"], y: 110, note: "3個 → 3×3", noteW: 250, ans: "9", t: 1.2, slow: 1.6 },
  { tokens: ["1", "＋", "3", "＋", "5", "＋", "7"], y: 300, note: "4個 → 4×4", noteW: 250, ans: "16", t: 5.6 },
  { tokens: ["1", "＋", "3", "＋", "5", "＋", "7", "＋", "9"], y: 490, note: "5個 → 5×5", noteW: 250, ans: "25", t: 8.4 },
  { tokens: ["1", "＋", "3", "＋", "5", "＋", "…", "＋", "1", "9"], y: 680, note: "(19＋1)÷2＝10個 → 10×10", noteW: 600, ans: "100", t: 11.1 },
  { tokens: ["1", "＋", "3", "＋", "5", "＋", "…", "＋", "9", "9"], y: 870, note: "(99＋1)÷2＝50個 → 50×50", noteW: 600, ans: "2500", t: 15.0 },
];
const isDigit = (t: string) => /[0-9]/.test(t);
const termsW = (r: Row) => r.tokens.reduce((a, t) => a + (isDigit(t) ? DIG : OP), 0);

// per-row pen schedule (frames): box → note → answer
function sched(r: Row) {
  const k = r.slow ?? 1;
  const long = r.noteW > 300;
  const b0 = s(r.t), b1 = b0 + s(0.55 * k);
  const n0 = b1 + s(0.12 * k), n1 = n0 + s((long ? 1.75 : 0.85) * k);
  const a0 = n1 + s(0.2 * k), a1 = a0 + s((0.3 + 0.12 * r.ans.length) * k);
  return { b0, b1, n0, n1, a0, a1 };
}
const END_RULE = s(18.9), BOOK = s(22.2);
export const TRICK_FRAMES = s(28);

export type Stroke = { a: number; b: number; pts: [number, number][]; wiggle?: boolean };
const STROKES: Stroke[] = ROWS.flatMap((r) => {
  const q = sched(r), w = termsW(r);
  const bx0 = X0 - 14, bx1 = X0 + w + 14, by0 = r.y - 6, by1 = r.y + FS + 16;
  const ansX = X0 + w + 104;
  return [
    { a: q.b0, b: q.b1, pts: [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1], [bx0, by0]] as [number, number][] },
    { a: q.n0, b: q.n1, pts: [[X0, r.y - 30], [X0 + r.noteW, r.y - 30]] as [number, number][], wiggle: true },
    { a: q.a0, b: q.a1, pts: [[ansX, r.y + 50], [ansX + r.ans.length * 58, r.y + 50]] as [number, number][], wiggle: true },
  ];
});
function along(pts: [number, number][], p: number): [number, number] {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = p * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, d / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}
const ease = (t: number) => t * t * (3 - 2 * t);
export function penFrom(STROKES: Stroke[], f: number): { x: number; y: number; down: boolean } {
  const rest: [number, number] = [930, 1180];
  for (let i = 0; i < STROKES.length; i++) {
    const st = STROKES[i];
    if (f >= st.a && f <= st.b) {
      const [x, y] = along(st.pts, (f - st.a) / Math.max(1, st.b - st.a));
      return { x, y: y + (st.wiggle ? Math.sin(f * 2.1) * 9 : 0), down: true };
    }
    const prevEnd = i === 0 ? rest : STROKES[i - 1].pts[STROKES[i - 1].pts.length - 1];
    const prevB = i === 0 ? 0 : STROKES[i - 1].b;
    if (f < st.a && f > prevB) {
      const t = ease((f - prevB) / (st.a - prevB));
      return { x: prevEnd[0] + (st.pts[0][0] - prevEnd[0]) * t, y: prevEnd[1] + (st.pts[0][1] - prevEnd[1]) * t - Math.sin(t * Math.PI) * 26, down: false };
    }
  }
  const last = STROKES[STROKES.length - 1];
  const e = last.pts[last.pts.length - 1];
  const t = ease(interpolate(f, [last.b, last.b + 22], [0, 1], clamp));
  return { x: e[0] + (1180 - e[0]) * t, y: e[1] + (1300 - e[1]) * t, down: false };
}

export function Pen({ x, y, down }: { x: number; y: number; down: boolean }) {
  const lift = down ? 0 : 10;
  return (
    <g>
      <ellipse cx={x + 70} cy={y + 34 + lift} rx={150} ry={15} fill="rgba(0,0,0,0.22)" transform={`rotate(-52 ${x} ${y})`} style={{ filter: "blur(7px)" }} />
      <g transform={`translate(${x},${y - lift}) rotate(34)`}>
        <polygon points="0,0 -9,-34 9,-34" fill="#2a2d33" />
        <polygon points="0,0 -3,-11 3,-11" fill={PEN} />
        <rect x={-13} y={-112} width={26} height={78} rx={5} fill="#3b3f47" />
        <rect x={-13} y={-520} width={26} height={410} rx={7} fill="#1c2d8c" />
        <rect x={-13} y={-520} width={9} height={410} rx={4} fill="rgba(255,255,255,0.22)" />
        <rect x={-15} y={-150} width={30} height={12} fill="#c9ccd3" />
      </g>
    </g>
  );
}

export function Written({ text, at, to, x, y, size }: { text: string; at: number; to: number; x: number; y: number; size: number }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, to], [0, 100], clamp);
  return <div style={{ position: "absolute", left: x, top: y, fontFamily: HANDF, fontWeight: 600, fontSize: size, color: PEN, whiteSpace: "nowrap", lineHeight: 1, clipPath: `inset(-30% ${100 - p}% -30% -3%)` }}>{text}</div>;
}

function Paper() {
  const f = useCurrentFrame();
  const pen = penFrom(STROKES, f);
  const shake = { x: Math.sin(f / 23) * 3 + Math.sin(f / 7.3) * 1.2, y: Math.cos(f / 19) * 3, r: Math.sin(f / 41) * 0.25 };
  const bookP = pop(f, BOOK, 15);
  return (
    <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 1080, overflow: "hidden", background: "#b9bcc2" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px) rotate(${-2.2 + shake.r}deg) scale(1.1)` }}>
        <Img src={staticFile("last15/paper.jpg")} style={{ position: "absolute", left: -160, top: -160, width: 1400, height: 1400 }} />
        {ROWS.map((r, ri) => {
          const q = sched(r), w = termsW(r);
          let cx = X0;
          const boxP = interpolate(f, [q.b0, q.b1], [0, 1], clamp);
          return (
            <div key={ri}>
              {r.tokens.map((t, i) => {
                const cw = isDigit(t) ? DIG : OP;
                const el = <div key={i} style={{ position: "absolute", left: cx, top: r.y, width: cw, textAlign: "center", fontFamily: G, fontWeight: 400, fontSize: FS, lineHeight: 1.15, color: INK, opacity: 0.92 }}>{t}</div>;
                cx += cw;
                return el;
              })}
              <div style={{ position: "absolute", left: X0 + w + 22, top: r.y, width: 60, textAlign: "center", fontFamily: G, fontSize: FS, lineHeight: 1.15, color: INK, opacity: 0.92 }}>＝</div>
              <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1080}>
                <rect x={X0 - 14} y={r.y - 6} width={w + 28} height={FS + 22} rx={5} fill="none" stroke={PEN} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - boxP} strokeLinecap="round" opacity={boxP > 0 ? 0.92 : 0} />
              </svg>
              <Written text={r.note} at={q.n0} to={q.n1} x={X0} y={r.y - 62} size={44} />
              <Written text={r.ans} at={q.a0} to={q.a1} x={X0 + w + 104} y={r.y - 12} size={104} />
            </div>
          );
        })}
        {f >= BOOK && (
          <div style={{ position: "absolute", left: 750, top: 60, transform: `translate(${(1 - bookP) * 480}px, ${(1 - bookP) * -300}px) rotate(${6 + (1 - bookP) * 16}deg)` }}>
            <Cover w={245} style={{ boxShadow: "-14px 22px 40px rgba(0,0,0,0.45)" }} />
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

function TopText() {
  const f = useCurrentFrame();
  const item = (a: number, b: number, node: React.ReactNode, size = 104) => {
    if (f < a || f >= b) return null;
    const p = pop(f, a, 13);
    return <div style={{ position: "absolute", left: 40, right: 40, top: 150, height: 240, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: size, lineHeight: 1.25, color: "#fff", transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }}><div style={{ whiteSpace: "nowrap" }}>{node}</div></div>;
  };
  return (
    <>
      {item(0, s(5.4), <>これ、一瞬で解ける？</>, 90)}
      {item(s(5.4), END_RULE, <>たす個数を数えるだけ！</>, 84)}
      {item(END_RULE, BOOK, <>奇数の和 ＝ <span style={{ color: "#f3cf5b" }}>個数×個数</span></>, 88)}
      {item(BOOK, TRICK_FRAMES, <>入試の「規則性」も<br /><span style={{ color: "#f3cf5b" }}>まず個数を数える。</span></>, 78)}
    </>
  );
}

export function TrickShort() {
  useBookFonts();
  const f = useCurrentFrame();
  const taps = ROWS.map((r) => sched(r).a1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Paper />
      <TopText />
      <div style={{ position: "absolute", left: 60, right: 150, top: 1548, fontFamily: G, fontWeight: 700, color: "#fff", opacity: inn(f, BOOK + s(1.2), 12) }}>
        <div style={{ fontSize: 30, color: "rgba(255,255,255,0.65)" }}>この「最初の一手」を、12テーマ集めた本</div>
        <div style={{ fontSize: 44, marginTop: 10 }}>『最後の15分、最初の一手。』</div>
      </div>
      <Audio src={staticFile("last15/music_trick.wav")} volume={(fr) => 0.42 * interpolate(fr, [0, 12], [0, 1], clamp) * interpolate(fr, [TRICK_FRAMES - 30, TRICK_FRAMES], [1, 0.5], clamp)} />
      {taps.map((t, i) => (
        <Sequence key={i} from={t} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/tap.wav")} volume={0.5} /></Sequence>
      ))}
      <Sequence from={END_RULE} durationInFrames={60} layout="none"><Audio src={staticFile("last15/sfx/chime.wav")} volume={0.5} /></Sequence>
      <Sequence from={BOOK} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/whoosh.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
}
