import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Cover, G, HANDF, clamp, inn, pop, s, useBookFonts } from "./kit";
import { INK, PEN, Pen, Written, penFrom, type Stroke } from "./TrickShort";

/**
 * Pen-on-paper Short #2 (1080×1920, ~29 s, music only): a real last-大問 from the book (第3章 規則性 —
 * 奇数の組分け). The pen makes the first move (count how many), and that same count answers (1), (2) and (3).
 */
const RED = "#d8372b";
// printed group line: [text, x]
const GROUPS: [string, number][] = [["1", 110], ["｜", 150], ["3", 200], ["5", 250], ["｜", 300], ["7", 350], ["9", 404], ["11", 458], ["｜", 536], ["13", 580], ["15", 668], ["17", 756], ["19", 844], ["｜", 922], ["…", 962]];
const GY = 172;
type W = { text: string; x: number; y: number; size: number; a: number; b: number; w: number };
const em = (t: string) => [...t].reduce((n, ch) => n + (/[0-9()]/.test(ch) ? 0.56 : ch === " " ? 0.3 : 1), 0);
const wr = (text: string, x: number, y: number, size: number, a: number, d: number): W => ({ text, x, y, size, a: s(a), b: s(a + d), w: em(text) * size });
const WR: W[] = [
  wr("1個", 96, GY + 72, 40, 3.8, 0.4), wr("2個", 204, GY + 72, 40, 4.4, 0.4), wr("3個", 384, GY + 72, 40, 5.0, 0.4), wr("4個", 690, GY + 72, 40, 5.6, 0.4),
  wr("1＋2＋3＋4＝10個 → 10×2−1", 110, 408, 44, 6.5, 2.5), wr("19", 706, 322, 88, 9.2, 0.6),
  wr("1＋…＋6＝21個 → 41の次", 110, 628, 44, 10.6, 2.4), wr("43", 706, 542, 88, 13.2, 0.6),
  wr("43〜55の7個 → (43＋55)×7÷2", 110, 848, 44, 14.6, 2.7), wr("343", 690, 762, 88, 17.5, 0.8),
];
const STROKES: Stroke[] = WR.map((q) => ({ a: q.a, b: q.b, pts: [[q.x, q.y + q.size * 0.62], [q.x + q.w, q.y + q.size * 0.62]] as [number, number][], wiggle: true }));
const MARU = s(19.3), BOOK = s(22.3);
export const BIGQ_FRAMES = s(29);
const ANS = [WR[5], WR[7], WR[9]];

function Paper() {
  const f = useCurrentFrame();
  const pen = penFrom(STROKES, f);
  const shake = { x: Math.sin(f / 23) * 3 + Math.sin(f / 7.3) * 1.2, y: Math.cos(f / 19) * 3, r: Math.sin(f / 41) * 0.25 };
  const bookP = pop(f, BOOK, 15);
  const P = (t: string, x: number, y: number, size = 42, weight = 400) => <div style={{ position: "absolute", left: x, top: y, fontFamily: G, fontWeight: weight, fontSize: size, lineHeight: 1.15, color: INK, opacity: 0.93, whiteSpace: "nowrap" }}>{t}</div>;
  return (
    <div style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 1080, overflow: "hidden", background: "#b9bcc2" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px) rotate(${-1.8 + shake.r}deg) scale(1.08)` }}>
        <Img src={staticFile("last15/paper.jpg")} style={{ position: "absolute", left: -160, top: -160, width: 1400, height: 1400 }} />
        <div style={{ position: "absolute", left: 110, top: 34, background: INK, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 34, padding: "4px 20px", borderRadius: 6 }}>大問 6</div>
        {P("奇数を、次のように組に分けます。", 110, 100)}
        {GROUPS.map(([t, x], i) => <div key={i} style={{ position: "absolute", left: x, top: GY, fontFamily: G, fontSize: 46, lineHeight: 1.15, color: t === "｜" ? "#8a8f98" : INK, opacity: 0.93 }}>{t}</div>)}
        {P("(1) 第4組の最後の数は？", 110, 344)}
        {P("(2) 第7組の最初の数は？", 110, 564)}
        {P("(3) 第7組の数の和は？", 110, 784)}
        {WR.map((q, i) => <Written key={i} text={q.text} at={q.a} to={q.b} x={q.x} y={q.y} size={q.size} />)}
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1080}>
          {ANS.map((q, i) => {
            const p = interpolate(f, [MARU + i * 10, MARU + i * 10 + 8], [0, 1], clamp);
            return <ellipse key={i} cx={q.x + q.w / 2} cy={q.y + 46} rx={q.w / 2 + 30} ry={56} fill="none" stroke={RED} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" opacity={p > 0 ? 0.9 : 0} transform={`rotate(-6 ${q.x + q.w / 2} ${q.y + 46})`} />;
          })}
        </svg>
        {f >= BOOK && (
          <div style={{ position: "absolute", left: 856, top: 396, transform: `translate(${(1 - bookP) * 420}px, ${(1 - bookP) * 200}px) rotate(${5 + (1 - bookP) * 14}deg)` }}>
            <Cover w={168} style={{ boxShadow: "-12px 18px 34px rgba(0,0,0,0.45)" }} />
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
  const item = (a: number, b: number, node: React.ReactNode, size: number) => {
    if (f < a || f >= b) return null;
    const p = pop(f, a, 13);
    return <div style={{ position: "absolute", left: 40, right: 40, top: 150, height: 240, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: size, lineHeight: 1.25, color: "#fff", transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }}><div style={{ whiteSpace: "nowrap" }}>{node}</div></div>;
  };
  const Y = ({ children }: { children: React.ReactNode }) => <span style={{ color: "#f3cf5b" }}>{children}</span>;
  return (
    <>
      {item(0, s(3.6), <>入試、最後の大問。<br />白紙で出す？</>, 84)}
      {item(s(3.6), s(10.4), <>最初の一手：<Y>個数を数える</Y></>, 76)}
      {item(s(10.4), MARU, <>(1)の数え方を、<Y>そのまま使う</Y></>, 72)}
      {item(MARU, BOOK, <>白紙のはずが、<Y>全問正解。</Y></>, 84)}
      {item(BOOK, BIGQ_FRAMES, <>最後の大問は、<br /><Y>最初の一手で決まる。</Y></>, 80)}
    </>
  );
}

export function BigQShort() {
  useBookFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Paper />
      <TopText />
      <div style={{ position: "absolute", left: 60, right: 150, top: 1548, fontFamily: G, fontWeight: 700, color: "#fff", opacity: inn(f, BOOK + s(1.2), 12) }}>
        <div style={{ fontSize: 30, color: "rgba(255,255,255,0.65)" }}>最後の2つの大問の「最初の一手」を、12テーマ</div>
        <div style={{ fontSize: 44, marginTop: 10 }}>『最後の15分、最初の一手。』</div>
      </div>
      <Audio src={staticFile("last15/music_trick.wav")} volume={(fr) => 0.42 * interpolate(fr, [0, 12], [0, 1], clamp) * interpolate(fr, [BIGQ_FRAMES - 30, BIGQ_FRAMES], [1, 0.5], clamp)} />
      {ANS.map((q, i) => (
        <Sequence key={i} from={q.b} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/tap.wav")} volume={0.5} /></Sequence>
      ))}
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={MARU + i * 10} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/pop.wav")} volume={0.4} /></Sequence>
      ))}
      <Sequence from={MARU + 30} durationInFrames={60} layout="none"><Audio src={staticFile("last15/sfx/chime.wav")} volume={0.5} /></Sequence>
      <Sequence from={BOOK} durationInFrames={40} layout="none"><Audio src={staticFile("last15/sfx/whoosh.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
}
