import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { G, HANDF, K, Pad, clamp, inn, pop, s, useBookFonts, win } from "./kit";
import { Ending } from "./PaperShort";

/**
 * 「水そう」Short — 第11章 例題1 (仕切りのある水そうに水を入れる), 1080×1920, music + sound effects only.
 * A different look from the boss-fight Shorts: the phone screen itself is the tank, and a rubber duck in a
 * 合格 headband rides the water.
 *   HOOK (0–2.8 s)   the screen floods from frame 0 — 「この水そう、何秒でいっぱい？」
 *   PROBLEM          the tank seen from the front, the three questions
 *   SLOW WAY         chasing the water surface: 20÷60＝0.333… → 時間切れ
 *   FIRST MOVE       水を3つの箱に分ける — each box fills in turn: 20秒 → 50秒 → 80秒
 *   WHY              箱の体積÷1秒の量 only; the graph bends where a box is full
 *   END              the shared last-month strategy + big-book ending
 * Answers (book p.108–109): (1) 20秒後 (2) 50秒後 (3) 80秒後.
 */
const fH = s(2.8), fP = s(4.6), fS = s(4.6), fM = s(14), fW = s(5.6), fE = s(10.8);
export const TANK_FRAMES = fH + fP + fS + fM + fW + fE;
const S0 = fP, M0 = fP + fS, W0 = M0 + fM, BODY = W0 + fW;

const RED = "#d8372b", YEL = "#f3cf5b", WATER = "#3aa7e0", DEEP = "#16659a", AQUA = "#e6f5fb";
const C1 = "#c9541f", C2 = "#2f9e6a", C3 = "#b23a8a"; // the three boxes
// the tank, front view: 100 cm² base = 800 px wide (left 40 | right 60), 40 px per cm
const TX = 140, TW = 800, TB = 1440, CM = 40, PX = TX + 320, TOP = TB - 18 * CM, RX = TX + TW;
const Y10 = TB - 10 * CM, Y16 = TB - 16 * CM;
const N = 5; // 大問5

const Wx = ({ at, src, volume = 0.5, dur = 80 }: { at: number; src: string; volume?: number; dur?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`last15/sfxw/${src}.wav`)} volume={volume} /></Sequence>
);

const wave = (x0: number, x1: number, y: number, yb: number, ph: number, amp = 5) => {
  if (yb - y < 1) return "";
  const n = Math.max(4, Math.round((x1 - x0) / 36));
  let d = `M${x0},${yb} L${x0},${y.toFixed(1)}`;
  for (let i = 0; i <= n; i++) d += ` L${(x0 + ((x1 - x0) * i) / n).toFixed(1)},${(y + Math.sin(i * 0.9 + ph) * amp).toFixed(1)}`;
  return `${d} L${x1},${yb} Z`;
};
const arc = (p: number, a: [number, number], b: [number, number], h: number): [number, number] => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - Math.sin(Math.PI * p) * h];

type Mood = "calm" | "panic" | "happy";
/** Rubber duck in a 合格 headband. (x, y) = where its belly meets the water / ground. */
function Duck({ x, y, w = 150, mood = "calm", rot = 0, style }: { x: number; y: number; w?: number; mood?: Mood; rot?: number; style?: CSSProperties }) {
  const h = w * 0.9, o = "#b97f00";
  return (
    <svg viewBox="0 0 210 180" width={w * 1.05} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h * 0.9, transform: `rotate(${rot}deg)`, overflow: "visible", ...style }}>
      <path d="M24,106 L4,82 L38,90 Z" fill="#f5b800" stroke={o} strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="95" cy="122" rx="78" ry="48" fill="#ffd23f" stroke={o} strokeWidth="4" />
      <ellipse cx="82" cy="124" rx="36" ry="22" fill="#f5b800" />
      <circle cx="142" cy="62" r="42" fill="#ffd23f" stroke={o} strokeWidth="4" />
      {mood === "calm" ? (
        <path d="M178,56 L208,68 L178,80 Z" fill="#f07c1e" stroke="#a84f08" strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <>
          <path d="M177,50 L209,54 L179,66 Z" fill="#f07c1e" stroke="#a84f08" strokeWidth="3" strokeLinejoin="round" />
          <path d="M177,72 L204,84 L176,88 Z" fill="#f07c1e" stroke="#a84f08" strokeWidth="3" strokeLinejoin="round" />
        </>
      )}
      <path d="M104,44 L80,26 M104,47 L78,52" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <path d="M103,45 Q142,20 181,45" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
      <circle cx="142" cy="31" r="7.5" fill={RED} />
      {mood === "calm" && <circle cx="154" cy="62" r="6.5" fill={K.ink} />}
      {mood === "panic" && (
        <>
          <circle cx="154" cy="62" r="13" fill="#fff" stroke={K.ink} strokeWidth="3" />
          <circle cx="156" cy="63" r="4.5" fill={K.ink} />
          <path d="M112,18 q-9,14 0,20 q9,-6 0,-20 Z M92,48 q-8,12 0,17 q8,-5 0,-17 Z" fill="#7fd0ff" stroke="#2b8fd0" strokeWidth="2" />
        </>
      )}
      {mood === "happy" && (
        <>
          <path d="M144,64 q10,-13 20,0" fill="none" stroke={K.ink} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="140" cy="80" rx="10" ry="6" fill="#ff9a8a" opacity="0.8" />
        </>
      )}
    </svg>
  );
}

const Tags = ({ dark }: { dark?: boolean }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
    <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 28px", borderRadius: 40 }}>中学入試　最後の大問</div>
    <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 24px", borderRadius: 40, border: dark ? "none" : `3px solid ${K.ink}` }}>水そう</div>
  </div>
);

// ------------------------------------------------------------ hook: the screen floods
function Hook() {
  const f = useCurrentFrame();
  const lvl = interpolate(f, [0, 40, 62, 80], [0.36, 0.62, 0.63, 1.12], clamp);
  const y = 1920 * (1 - lvl);
  const shake = Math.sin(f * 2.3) * interpolate(f, [0, 60], [2, 9], clamp);
  const under = (top: number) => (y < top ? Math.sin(f / 2.2) * 7 : 0); // text wobbles once the water passes it
  const bub = Array.from({ length: 26 }, (_, i) => ({ x: 60 + ((i * 211) % 960), sp: 9 + (i % 5) * 4, r: 10 + (i % 4) * 7, o: (i * 37) % 90 }));
  const flash = interpolate(f, [fH - 6, fH], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0a2740, #0e3f63)" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, 0)` }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <rect x={70} y={0} width={210} height={64} fill="#8a96a3" />
          <rect x={196} y={0} width={84} height={120} rx={10} fill="#a9b4bf" stroke="#5c6b7a" strokeWidth={5} />
          <rect x={206} y={110} width={64} height={Math.max(0, y - 100)} fill="#8fd4ff" />
          <rect x={220} y={110} width={10} height={Math.max(0, y - 100)} fill="#fff" opacity={0.7} transform={`translate(${(f * 7) % 24}, 0)`} />
          <path d={wave(-20, 1100, y, 1940, f / 3.2, 16)} fill={WATER} opacity={0.82} />
          <path d={wave(-20, 1100, y + 26, 1940, f / 4.1 + 2, 12)} fill={DEEP} opacity={0.35} />
          {bub.map((b, i) => {
            const by = 1920 - (((f + b.o) * b.sp) % 1500);
            return by > y + 20 ? <circle key={i} cx={b.x + Math.sin((f + i * 9) / 7) * 14} cy={by} r={b.r} fill="none" stroke="#fff" strokeWidth={4} opacity={0.75} /> : null;
          })}
        </svg>
        <Tags dark />
        <div style={{ position: "absolute", left: 150, top: y - 110, width: 300, height: 390, background: "#fff", borderRadius: 8, boxShadow: "0 16px 30px rgba(0,0,0,0.35)", transform: `rotate(${-8 + Math.sin(f / 5) * 6}deg)`, fontFamily: G, fontWeight: 700, color: K.ink, padding: "18px 24px" }}>
          <div style={{ fontSize: 34, borderBottom: `4px solid ${K.ink}`, paddingBottom: 6 }}>算数　大問{N}</div>
          <div style={{ fontSize: 76, color: RED, marginTop: 70, textAlign: "center", transform: "rotate(-8deg)" }}>白紙…</div>
        </div>
        <Duck x={770} y={y + 14 + Math.sin(f / 3) * 12} w={270} mood="panic" rot={Math.sin(f / 4) * 9} />
        <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 104, lineHeight: 1.25, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,0.55)", transform: `translate(${under(380)}px, 0) scale(${0.92 + 0.08 * pop(f, 0, 9)})` }}>この水そう、<br /><span style={{ color: YEL }}>何秒</span>でいっぱい？</div>
        {f >= 38 && <div style={{ position: "absolute", left: 400, right: 0, top: 1000, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 96, color: "rgba(255,255,255,0.85)", letterSpacing: 10, transform: `translate(${Math.sin(f / 2) * 10}px, ${-(f - 38) * 5}px)`, opacity: win(f, 38, 62, 6) }}>ゴボゴボ…</div>}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 108, color: YEL, textShadow: "0 9px 0 #000", transform: `scale(${pop(f, 50, 8)}) rotate(-3deg)` }}>一手で解ける？</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Wx at={0} src="splash" volume={0.6} />
      <Wx at={0} src="pour" volume={0.5} dur={76} />
      <Wx at={36} src="bubble" volume={0.5} />
      <Wx at={50} src="hit" volume={0.6} />
      <Wx at={fH - 14} src="whoosh" volume={0.45} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ the tank and its water
const solveT = (f: number) => interpolate((f - M0) / 30, [2.2, 4.6, 5.4, 8.2, 9.2, 11.8], [0, 20, 20, 50, 50, 80], clamp);
const levels = (t: number) => {
  const hL = t <= 20 ? t / 2 : t <= 50 ? 10 : 10 + (t - 50) / 5;
  const hR = t <= 20 ? 0 : t <= 50 ? (t - 20) / 3 : hL;
  return { yL: TB - hL * CM, yR: TB - hR * CM };
};
const A1 = M0 + s(4.6), A2 = M0 + s(8.2), A3 = M0 + s(11.8); // the three answers land

const Pill = ({ x, y, at, children, bg = "#fff", color = K.ink, size = 40 }: { x: number; y: number; at: number; children: ReactNode; bg?: string; color?: string; size?: number }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 300, width: 600, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(f, at, 10)})` }}>
      <div style={{ background: bg, color, fontFamily: G, fontWeight: 700, fontSize: size, padding: "4px 20px", borderRadius: 14, boxShadow: "0 6px 14px rgba(0,0,0,0.22)", whiteSpace: "nowrap", border: `3px solid ${K.ink}` }}>{children}</div>
    </div>
  );
};

function TankArt() {
  const f = useCurrentFrame();
  const t = solveT(f);
  const { yL, yR } = levels(t);
  const pouring = f >= M0 + s(2.2) && f < A3 + 3;
  const over = t >= 20 && t < 50 && f >= M0 + s(5.4);
  const boxes = f >= M0 + 12;
  const bo = (at: number) => inn(f, at, 6);
  const drip = f < M0 ? ((f * 9) % 260) : -1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <rect x={TX} y={TOP} width={TW} height={TB - TOP} fill="#fff" opacity={0.7} />
      {boxes && (
        <>
          <rect x={TX + 5} y={Y10 + 5} width={PX - TX - 10} height={TB - Y10 - 10} fill={C1} opacity={0.12 * bo(M0 + 15)} />
          <rect x={PX + 5} y={Y10 + 5} width={RX - PX - 10} height={TB - Y10 - 10} fill={C2} opacity={0.12 * bo(M0 + 24)} />
          <rect x={TX + 5} y={Y16 + 5} width={TW - 10} height={Y10 - Y16 - 10} fill={C3} opacity={0.12 * bo(M0 + 33)} />
        </>
      )}
      <path d={wave(TX, PX, yL, TB, f / 3, t > 0 && t < 80 ? 4 : 2)} fill={WATER} opacity={0.85} />
      <path d={wave(PX, RX, yR, TB, f / 3 + 1.7, t > 20 && t < 80 ? 4 : 2)} fill={WATER} opacity={0.85} />
      {over && <rect x={PX + 4} y={Y10 - 8} width={26} height={yR - Y10 + 8} rx={10} fill="#8fd4ff" />}
      {over && <rect x={PX - 30} y={Y10 - 10} width={64} height={12} rx={6} fill="#8fd4ff" />}
      {pouring && <rect x={TX + 118} y={726} width={28} height={Math.max(0, yL - 726)} fill="#8fd4ff" />}
      {pouring && <rect x={TX + 126} y={726} width={6} height={Math.max(0, yL - 726)} fill="#fff" opacity={0.7} />}
      {drip >= 0 && drip < 200 && <ellipse cx={TX + 132} cy={732 + drip * 3.3} rx={8} ry={12} fill="#8fd4ff" />}
      <rect x={PX - 6} y={Y10} width={12} height={TB - Y10} fill={K.ink} />
      <path d={`M${TX},${TOP} L${TX},${TB} L${RX},${TB} L${RX},${TOP}`} fill="none" stroke={K.ink} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={TX + 8} y1={Y16} x2={RX - 8} y2={Y16} stroke={K.ink} strokeWidth={4} strokeDasharray="14 12" opacity={0.7} />
      {boxes && (
        <>
          <rect x={TX + 9} y={Y10 + 9} width={PX - TX - 21} height={TB - Y10 - 18} fill="none" stroke={C1} strokeWidth={7} strokeDasharray="20 12" opacity={bo(M0 + 15)} />
          <rect x={PX + 12} y={Y10 + 9} width={RX - PX - 21} height={TB - Y10 - 18} fill="none" stroke={C2} strokeWidth={7} strokeDasharray="20 12" opacity={bo(M0 + 24)} />
          <rect x={TX + 9} y={Y16 + 9} width={TW - 18} height={Y10 - Y16 - 18} fill="none" stroke={C3} strokeWidth={7} strokeDasharray="20 12" opacity={bo(M0 + 33)} />
        </>
      )}
      {/* the tap */}
      <rect x={TX - 10} y={664} width={150} height={30} rx={8} fill="#a9b4bf" stroke="#5c6b7a" strokeWidth={4} />
      <rect x={TX + 112} y={664} width={40} height={64} rx={8} fill="#a9b4bf" stroke="#5c6b7a" strokeWidth={4} />
      <rect x={TX + 30} y={640} width={46} height={26} rx={6} fill={RED} />
    </svg>
  );
}

function duckPose(f: number): { x: number; y: number; mood: Mood; rot: number } {
  const m = (f - M0) / 30;
  const { yL, yR } = levels(solveT(f));
  const bob = Math.sin(f / 5) * 5;
  const cheer = [A1, A2, A3].some((a) => f >= a && f < a + 24);
  if (f >= W0) {
    const p = interpolate(f, [W0, W0 + 12], [0, 1], clamp);
    const [x, y] = arc(p, [540, Y16 + 14], [900, 748], 160);
    return { x, y, mood: "happy", rot: Math.sin(f / 6) * 5 };
  }
  if (m < 1.0) return { x: 868, y: TOP + 6 + (f >= S0 + 58 && f < M0 ? Math.sin(f * 1.7) * 4 : 0), mood: f >= S0 + 58 && f < M0 ? "panic" : "calm", rot: 0 };
  if (m < 1.8) {
    const [x, y] = arc((m - 1.0) / 0.8, [868, TOP + 6], [TX + 160, TB - 2], 260);
    return { x, y, mood: "happy", rot: -((m - 1.0) / 0.8) * 360 };
  }
  if (m < 4.7) return { x: TX + 160, y: yL + 14 + (m > 2.2 ? bob : 0), mood: cheer ? "happy" : "calm", rot: m > 2.2 ? Math.sin(f / 7) * 5 : 0 };
  if (m < 5.3) {
    const [x, y] = arc((m - 4.7) / 0.6, [TX + 160, Y10 + 14], [PX + 240, TB - 2], 190);
    return { x, y, mood: "happy", rot: ((m - 4.7) / 0.6) * 360 };
  }
  const x = interpolate(m, [8.2, 9.4], [PX + 240, 540], clamp);
  return { x, y: yR + 14 + (m > 5.4 ? bob : 0), mood: cheer || f >= A3 ? "happy" : "calm", rot: Math.sin(f / 7) * 5 };
}

function Card() {
  const f = useCurrentFrame();
  const move = f >= M0;
  const rows: [string, string, number][] = [["(1) 左が10cmになるのは？", "20秒後", A1], ["(2) 右も10cmになるのは？", "50秒後", A2], ["(3) 全体が16cmになるのは？", "80秒後", A3]];
  return (
    <div style={{ position: "absolute", left: 60, top: 222, width: 960, height: 412, background: "#fff", borderRadius: 26, border: `5px solid ${K.ink}`, boxShadow: "0 14px 0 rgba(22,101,154,0.25)", fontFamily: G, color: K.ink, transform: `scale(${0.9 + 0.1 * pop(f, 0, 12)})`, overflow: "hidden" }}>
      {!move ? (
        <div style={{ position: "absolute", left: 34, right: 30, top: 12, fontSize: 36, lineHeight: 1.4, fontWeight: 400 }}>
          底面積100cm²の水そう。高さ10cmの仕切りで<br />左40cm²と右60cm²に分かれています。<br /><b>左側にだけ</b>、<b style={{ color: DEEP }}>毎秒20cm³</b>の水を入れます。
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 172, background: K.orangeSoft, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${pop(f, M0, 9)})` }}>
            <div style={{ background: K.orange, color: "#fff", fontWeight: 700, fontSize: 38, padding: "4px 22px", borderRadius: 30 }}>最初の一手</div>
            <div style={{ fontWeight: 700, fontSize: 40, color: K.muted }}>水面は追いかけない。</div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 68, lineHeight: 1.15, opacity: inn(f, M0 + 8, 5), transform: `scale(${0.85 + 0.15 * pop(f, M0 + 8, 9)})` }}>水を<span style={{ color: K.orange }}>3つの箱</span>に分ける。</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 176, borderTop: `3px solid #d8e3ea` }}>
        {rows.map(([q, a, at], i) => (
          <div key={i} style={{ height: 74, display: "flex", alignItems: "center", padding: "0 34px", borderBottom: i < 2 ? "2px solid #e6edf2" : "none", opacity: inn(f, 14 + i * 12, 8), background: f >= at && f < at + 16 ? "rgba(243,207,91,0.5)" : "transparent" }}>
            <div style={{ flex: 1, fontSize: 42, fontWeight: 700 }}>{q}</div>
            {f >= at && (
              <div style={{ position: "relative", fontFamily: HANDF, fontWeight: 600, fontSize: 52, color: RED, width: 230, textAlign: "center", transform: `scale(${pop(f, at, 8)})` }}>
                {a}
                <div style={{ position: "absolute", left: 6, right: 6, top: 2, bottom: 0, border: `5px solid ${RED}`, borderRadius: "50%", transform: "rotate(-4deg)" }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Why() {
  const f = useCurrentFrame() - W0;
  if (f < 0) return null;
  const g = { x0: 110, y0: 300, sx: 8, sy: 15 };
  const P = (t: number, h: number) => `${g.x0 + t * g.sx},${g.y0 - h * g.sy}`;
  const len = 300 + 240 + 310;
  const draw = interpolate(f, [62, 108], [len, 0], clamp);
  const dot = (t: number, h: number, at: number, c: string) => (f >= at ? <circle cx={g.x0 + t * g.sx} cy={g.y0 - h * g.sy} r={13 * pop(f, at, 8)} fill={c} stroke="#fff" strokeWidth={4} /> : null);
  return (
    <div style={{ position: "absolute", left: 70, top: 744, width: 940, height: 776, background: "#fff", borderRadius: 30, border: `5px solid ${K.ink}`, boxShadow: "0 30px 60px rgba(0,0,0,0.3)", fontFamily: G, color: K.ink, transform: `translateY(${(1 - pop(f, 0, 13)) * 900}px)` }}>
      <div style={{ position: "absolute", left: 40, top: -34, background: K.orange, color: "#fff", fontWeight: 700, fontSize: 46, padding: "8px 34px", borderRadius: 40 }}>なぜ速い？</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontWeight: 700, fontSize: 66, lineHeight: 1.3, opacity: inn(f, 8, 6), transform: `scale(${0.9 + 0.1 * pop(f, 8, 10)})` }}>箱の体積 ÷ 1秒の量。<br /><span style={{ color: K.orange }}>それだけ。</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 232, textAlign: "center", fontWeight: 700, fontSize: 46, color: C2, opacity: inn(f, 38, 8) }}>割り切れる数しか出てこない。</div>
      <svg width={880} height={370} style={{ position: "absolute", left: 30, top: 306, opacity: inn(f, 56, 8) }}>
        <line x1={g.x0} y1={g.y0} x2={g.x0 + 700} y2={g.y0} stroke={K.ink} strokeWidth={5} />
        <line x1={g.x0} y1={g.y0} x2={g.x0} y2={30} stroke={K.ink} strokeWidth={5} />
        <line x1={g.x0} y1={g.y0 - 150} x2={g.x0 + 690} y2={g.y0 - 150} stroke="#c8d3db" strokeWidth={3} strokeDasharray="10 8" />
        <polyline points={`${P(0, 0)} ${P(20, 10)} ${P(50, 10)} ${P(80, 16)}`} fill="none" stroke={DEEP} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={draw} />
        {dot(20, 10, 76, C1)}
        {dot(50, 10, 90, C2)}
        {dot(80, 16, 106, C3)}
        <g fontFamily={G} fontWeight={700} fontSize={32} fill={K.ink}>
          <text x={g.x0 + 160} y={g.y0 + 42} textAnchor="middle">20秒</text>
          <text x={g.x0 + 400} y={g.y0 + 42} textAnchor="middle">50秒</text>
          <text x={g.x0 + 640} y={g.y0 + 42} textAnchor="middle">80秒</text>
          <text x={g.x0 - 14} y={g.y0 - 140} textAnchor="end">10cm</text>
          <text x={g.x0 - 14} y={g.y0 - 230} textAnchor="end">16cm</text>
          <text x={g.x0 + 14} y={26} fontSize={28} fill={K.muted}>左側の深さ</text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 688, textAlign: "center", fontWeight: 700, fontSize: 44, opacity: inn(f, 108, 6), transform: `scale(${0.9 + 0.1 * pop(f, 108, 9)})` }}>グラフの<span style={{ color: RED }}>折れ目</span>＝箱がいっぱいになる所</div>
    </div>
  );
}

function Body() {
  const f = useCurrentFrame();
  const t = solveT(f);
  const d = duckPose(f);
  const tag = (at: number): CSSProperties => ({ position: "absolute", fontFamily: G, fontWeight: 700, fontSize: 36, color: K.ink, background: "#fff", border: `3px solid ${K.ink}`, borderRadius: 10, padding: "2px 14px", whiteSpace: "nowrap", transform: `scale(${pop(f, at, 9)})` });
  const cap = f < S0 ? "左にだけ水を入れる。何秒後？" : f < M0 ? "水面を追いかけると、割り切れない…" : "";
  const plus = (at: number) => f >= at && f < at + 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${AQUA}, #cfe9f5)` }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(22,101,154,0.10) 3px, transparent 3px)", backgroundSize: "54px 54px" }} />
      <Tags />
      <Card />
      <TankArt />
      <div style={{ ...tag(30), left: TX + 176, top: 654, background: DEEP, color: "#fff", border: "none", fontSize: 38, padding: "4px 20px" }}>毎秒 20cm³</div>
      <div style={{ ...tag(44), left: PX - 96, top: Y10 - 62, opacity: f >= M0 + 10 ? 0 : 1 }}>仕切り 10cm</div>
      <div style={{ ...tag(58), left: RX - 132, top: Y16 - 58 }}>16cm</div>
      <div style={{ position: "absolute", left: TX, width: PX - TX, top: TB + 14, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 40, color: K.ink, opacity: inn(f, 66, 8) }}>左 40cm²</div>
      <div style={{ position: "absolute", left: PX, width: RX - PX, top: TB + 14, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 40, color: K.ink, opacity: inn(f, 74, 8) }}>右 60cm²</div>
      <Duck x={d.x} y={d.y} mood={d.mood} rot={d.rot} w={f >= W0 ? 124 : 140} style={{ zIndex: f >= W0 ? 5 : 0 }} />
      {/* the three boxes */}
      <Pill x={TX + 160} y={Y10 + 60} at={M0 + s(1.8)} size={38}>① 40×10＝400</Pill>
      <Pill x={TX + 160} y={Y10 + 140} at={M0 + s(2.3)} bg={YEL} size={42}>÷20＝20秒</Pill>
      <Pill x={PX + 240} y={Y10 + 60} at={M0 + s(5.0)} size={40}>② 60×10＝600</Pill>
      <Pill x={PX + 240} y={Y10 + 140} at={M0 + s(5.5)} bg={YEL} size={44}>÷20＝30秒</Pill>
      <Pill x={540} y={Y16 + 46} at={M0 + s(8.8)} size={40}>③ 100×6＝600</Pill>
      <Pill x={540} y={Y16 + 126} at={M0 + s(9.3)} bg={YEL} size={44}>÷20＝30秒</Pill>
      {/* stopwatch */}
      {f >= M0 + s(1.8) && f < W0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1528, display: "flex", justifyContent: "center", transform: `scale(${pop(f, M0 + s(1.8), 10)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, background: K.night, borderRadius: 26, padding: "10px 44px", boxShadow: "0 12px 0 rgba(0,0,0,0.2)", fontFamily: G, fontWeight: 700, color: "#fff" }}>
            <svg width={76} height={86} viewBox="0 0 76 86"><rect x={30} y={0} width={16} height={12} fill="#fff" /><circle cx={38} cy={48} r={32} fill="none" stroke="#fff" strokeWidth={7} /><line x1={38} y1={48} x2={38 + 22 * Math.sin((t / 80) * Math.PI * 2)} y2={48 - 22 * Math.cos((t / 80) * Math.PI * 2)} stroke={YEL} strokeWidth={7} strokeLinecap="round" /></svg>
            <div style={{ fontSize: 40, opacity: 0.8 }}>合計</div>
            <div style={{ fontSize: 104, lineHeight: 1, color: [A1, A2, A3].some((a) => f >= a && f < a + 20) ? YEL : "#fff", minWidth: 150, textAlign: "right" }}>{Math.round(t)}</div>
            <div style={{ fontSize: 56 }}>秒</div>
          </div>
        </div>
      )}
      {plus(M0 + s(5.5)) && <div style={{ position: "absolute", left: 800, top: 1470, fontFamily: G, fontWeight: 700, fontSize: 60, color: C2, transform: `scale(${pop(f, M0 + s(5.5), 8)}) rotate(8deg)` }}>＋30</div>}
      {plus(M0 + s(9.3)) && <div style={{ position: "absolute", left: 800, top: 1470, fontFamily: G, fontWeight: 700, fontSize: 60, color: C3, transform: `scale(${pop(f, M0 + s(9.3), 8)}) rotate(8deg)` }}>＋30</div>}
      {f >= A3 + 10 && f < W0 && <div style={{ position: "absolute", left: PX, width: RX - PX, top: 1296, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 84, color: RED, textShadow: "0 5px 0 #fff, 0 -5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff", transform: `scale(${pop(f, A3 + 10, 8)}) rotate(-3deg)` }}>全問正解！</div>}
      {cap && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1548, display: "flex", justifyContent: "center", opacity: f < S0 ? win(f, 20, S0, 6) : win(f, S0 + 6, M0, 6) }}>
          <div style={{ background: "rgba(14,26,38,0.9)", color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 46, padding: "12px 34px", borderRadius: 16 }}>{cap}</div>
        </div>
      )}
      {/* the slow way */}
      {f >= S0 && f < M0 + 6 && (
        <AbsoluteFill style={{ opacity: win(f, S0, M0 + 6, 6) }}>
          <Pad label="よくある下書き" style={{ left: 90, top: 770, width: 900, height: 520, transform: `rotate(-1.5deg) translateY(${(1 - pop(f, S0, 13)) * 60}px)` }}>
            <Memo />
          </Pad>
        </AbsoluteFill>
      )}
      <Why />
      <Wx at={4} src="pop" volume={0.4} />
      {[30, 44, 58].map((a) => <Wx key={a} at={a} src="tick" volume={0.35} />)}
      <Wx at={S0} src="whoosh" volume={0.35} />
      <Wx at={S0 + 60} src="fail" volume={0.5} dur={60} />
      <Wx at={S0 + 104} src="hit" volume={0.6} />
      <Wx at={M0} src="hit" volume={0.5} />
      {[15, 24, 33].map((a) => <Wx key={a} at={M0 + a} src="pop" volume={0.4} />)}
      <Wx at={M0 + s(1.0)} src="whoosh" volume={0.3} />
      <Wx at={M0 + s(1.8)} src="splash" volume={0.4} />
      <Wx at={M0 + s(2.2)} src="pour" volume={0.4} dur={s(2.4)} />
      <Wx at={M0 + s(5.3)} src="splash" volume={0.4} />
      <Wx at={M0 + s(5.4)} src="pour" volume={0.4} dur={s(2.8)} />
      <Wx at={M0 + s(9.2)} src="pour" volume={0.4} dur={s(2.6)} />
      {[A1, A2, A3].map((a) => <Wx key={a} at={a} src="chime" volume={0.6} />)}
      <Wx at={A3 + 10} src="hit" volume={0.45} />
      <Wx at={W0} src="whoosh" volume={0.35} />
      <Wx at={W0 + 8} src="pop" volume={0.4} />
      <Wx at={W0 + 108} src="chime" volume={0.45} />
    </AbsoluteFill>
  );
}

function Memo() {
  const f = useCurrentFrame() - S0;
  const line = (text: string, at: number, top: number, color = K.ink, size = 50) => {
    if (f < at) return null;
    const p = interpolate(f, [at, at + 16], [0, 100], clamp);
    return <div style={{ position: "absolute", left: 50, top, fontFamily: HANDF, fontWeight: 600, fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -2%)` }}>{text}</div>;
  };
  return (
    <>
      {line("水面は1秒に何cm上がる？", 10, 54)}
      {line("左：20÷40＝0.5cm", 34, 156)}
      {line("右：20÷60＝0.333…", 58, 258, RED)}
      {line("10÷0.333…＝？？？", 82, 360, RED)}
      {f >= 104 && <div style={{ position: "absolute", left: 508, top: 404, fontFamily: G, fontWeight: 700, fontSize: 80, lineHeight: 1.25, whiteSpace: "nowrap", color: RED, border: `9px solid ${RED}`, borderRadius: 18, padding: "0 20px", background: "rgba(255,255,255,0.85)", transform: `rotate(-8deg) scale(${1 + (1 - pop(f, 104, 7)) * 1.6})`, opacity: inn(f, 104, 3) }}>時間切れ</div>}
    </>
  );
}

function ClearBeat() {
  const f = useCurrentFrame();
  const drops = Array.from({ length: 40 }, (_, i) => ({ a: (i * 137.5 * Math.PI) / 180, v: 26 + (i % 6) * 9, c: ["#8fd4ff", "#fff", YEL, WATER][i % 4], r: 12 + (i % 3) * 8 }));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0a2740, #0e3f63)" }}>
      {drops.map((p, i) => <div key={i} style={{ position: "absolute", left: 540 + Math.cos(p.a) * p.v * f * 0.9, top: 980 + Math.sin(p.a) * p.v * f * 0.9 + f * f * 0.5, width: p.r, height: p.r * 1.3, borderRadius: "50%", background: p.c }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 120, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 2, 7)}) rotate(-3deg)` }}>大問{N}、クリア！</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 64, color: "#fff", opacity: inn(f, 14, 6) }}>(1)(2)(3) 全問正解</div>
      <Duck x={540} y={1260 - Math.abs(Math.sin(f / 5)) * 90} w={520} mood="happy" rot={Math.sin(f / 5) * 8} />
    </AbsoluteFill>
  );
}

export function TankShort() {
  useBookFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={fH}><Hook /></Sequence>
      <Sequence from={fH} durationInFrames={BODY}><Body /></Sequence>
      <Sequence from={fH + BODY}><Ending sp={{ n: N }} intro={<ClearBeat />} dir="sfxw" /></Sequence>
      <Audio src={staticFile("last15/water_tank.wav")} volume={(fr: number) => 0.5 * interpolate(fr, [0, 6], [0, 1], clamp)} />
    </AbsoluteFill>
  );
}
