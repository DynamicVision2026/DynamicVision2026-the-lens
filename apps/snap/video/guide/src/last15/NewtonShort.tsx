import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { G, HANDF, K, clamp, inn, pop, s, useBookFonts, win } from "./kit";
import { AD_END, AdEnding, CornerBook } from "./PaperShort";

/**
 * 「牛と草」ad Short — 第9章 例題1 (草を食べる牛), 1080×1920, ~26.6 s, music + sound effects only.
 *   HOOK (0–2.8 s)    a cow stampede charges into a meadow that grows while you watch — 「牛25頭 vs 伸びる草」
 *   SLOW (2.8–6.0)    10×20＝200, 15×10＝150 … the numbers don't match → 時間切れ
 *   FIRST MOVE        2行の帳ぼ: stack the two rows and subtract — the starting grass vanishes
 *                     → (1) 1日5  (2) はじめ100  (3) 5頭は伸びる係, 20頭で100÷20＝5日
 *   WHY (16.4–18.6)   「引けば、はじめの草が消える。」
 *   END               shared two-book Amazon ending, opened by 「25頭、5日で完食！」
 * Answers (book p.88–89): (1) 5  (2) 100  (3) 5日.
 * The Book 1 cover sits in the top-left corner from frame 0.
 */
const T_SLOW = 2.8, T_MOVE = 6.0, T_WHY = 16.4, T_END = 18.6;
export const NEWTON_FRAMES = s(T_END) + s(AD_END);
const RED = "#d8372b", YEL = "#f3cf5b", GRASS = "#4caf50", DEEPG = "#2e7d32", SKY = "#bfe6ff";
const C_START = "#3b7dd8", C_GROW = "#43a047"; // the two parts of each ledger row
const N = 6; // 大問6

const Sx = ({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={70} layout="none"><Audio src={staticFile(`last15/sfx8/${src}.wav`)} volume={volume * 0.7} /></Sequence>
);

/** Cartoon cow facing left. (x, y) = feet centre. `chew` animates the jaw, `hat` gives it a red cap. */
function Cow({ x, y, w = 200, chew = 0, hat = false, bob = 0, flip = false, style }: { x: number; y: number; w?: number; chew?: number; hat?: boolean; bob?: number; flip?: boolean; style?: CSSProperties }) {
  const h = w * 0.72, jaw = Math.abs(Math.sin(chew)) * 6;
  return (
    <svg viewBox="0 0 200 144" width={w} height={h} style={{ position: "absolute", left: x - w / 2, top: y - h, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
      {[52, 82, 132, 160].map((lx, i) => <rect key={i} x={lx} y={98} width={14} height={40} rx={5} fill="#f4f1ea" stroke="#222" strokeWidth={4} />)}
      <path d="M176,72 q22,4 18,34" fill="none" stroke="#222" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={112} cy={80} rx={72} ry={36} fill="#f4f1ea" stroke="#222" strokeWidth={5} />
      <path d="M88,50 q18,8 10,28 q-22,6 -26,-12 Z M140,62 q20,-6 26,14 q-10,20 -28,8 Z M118,96 q12,-4 18,8 q-8,8 -20,0 Z" fill="#222" />
      <g transform={`translate(0 ${bob})`}>
        <path d="M30,30 q-10,-14 -4,-24 M62,28 q8,-14 4,-24" fill="none" stroke="#d9c38c" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={46} cy={58} rx={34} ry={30} fill="#f4f1ea" stroke="#222" strokeWidth={5} />
        <ellipse cx={14} cy={44} rx={12} ry={7} fill="#f4f1ea" stroke="#222" strokeWidth={4} />
        <ellipse cx={80} cy={44} rx={12} ry={7} fill="#f4f1ea" stroke="#222" strokeWidth={4} />
        <circle cx={34} cy={50} r={5} fill="#222" /><circle cx={58} cy={50} r={5} fill="#222" />
        <ellipse cx={46} cy={78 + jaw * 0.4} rx={26} ry={15} fill="#f7a8b8" stroke="#222" strokeWidth={4} />
        <circle cx={38} cy={76 + jaw * 0.4} r={3.5} fill="#222" /><circle cx={54} cy={76 + jaw * 0.4} r={3.5} fill="#222" />
        {chew !== 0 && <path d={`M30,${90 + jaw} q16,${4 + jaw} 32,0`} fill="none" stroke={DEEPG} strokeWidth={6} strokeLinecap="round" />}
        {hat && (
          <g>
            <path d="M18,32 q28,-34 56,0 Z" fill={RED} stroke="#222" strokeWidth={4} strokeLinejoin="round" />
            <rect x={10} y={28} width={72} height={9} rx={4} fill={RED} stroke="#222" strokeWidth={3} />
          </g>
        )}
      </g>
    </svg>
  );
}

/** A field of grass blades rising to `top` (px), swaying. */
function Grass({ top, f, n = 70, color = GRASS, y0 = 1920 }: { top: number; f: number; n?: number; color?: string; y0?: number }) {
  const blades = Array.from({ length: n }, (_, i) => ({ x: (i * 1080) / (n - 1) + ((i * 37) % 13) - 6, hv: 0.65 + ((i * 53) % 35) / 100, ph: i * 0.7 }));
  const H = y0 - top;
  if (H <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={0} y={top + H * 0.35} width={1080} height={1920} fill={DEEPG} />
      {blades.map((b, i) => {
        const tip = y0 - H * b.hv, sway = Math.sin(f / 6 + b.ph) * 14;
        return <path key={i} d={`M${b.x - 16},${y0} Q${b.x - 4},${(tip + y0) / 2} ${b.x + sway},${tip} Q${b.x + 8},${(tip + y0) / 2} ${b.x + 16},${y0} Z`} fill={i % 3 ? color : "#66bb6a"} />;
      })}
    </svg>
  );
}

// ------------------------------------------------------------ hook: the stampede
function Hook() {
  const f = useCurrentFrame();
  const top = interpolate(f, [0, 70], [1180, 760], clamp); // the meadow keeps growing
  const shake = Math.sin(f * 2.1) * interpolate(f, [0, 20, 70], [10, 6, 2], clamp);
  const cows = Array.from({ length: 9 }, (_, i) => ({ row: i % 3, d: i * 3, sp: 20 + (i % 4) * 3 }));
  const flash = interpolate(f, [s(T_SLOW) - 4, s(T_SLOW)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${SKY}, #e9f7ff 55%)` }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${Math.cos(f * 1.7) * 3}px)` }}>
        <Grass top={top} f={f} />
        {cows.map((c, i) => {
          const x = 700 - (f - c.d) * c.sp + c.row * 90 + (i > 4 ? 420 : 0);
          const y = 1300 + c.row * 190;
          return x > -260 && x < 1300 ? <Cow key={i} x={x} y={y} w={300 - c.row * 10} bob={Math.abs(Math.sin((f + i * 3) / 2.2)) * -16} chew={f / 2 + i} /> : null;
        })}
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ position: "absolute", left: 640 - ((f * 9 + r * 120) % 700), top: 1180 + r * 190, width: 220, height: 70, borderRadius: "50%", background: "rgba(150,120,80,0.35)", filter: "blur(10px)" }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
          <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 28px", borderRadius: 40 }}>中学入試　最後の大問</div>
          <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 24px", borderRadius: 40, border: `3px solid ${K.ink}` }}>入試直前</div>
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 118, lineHeight: 1.15, color: K.ink, textShadow: "0 6px 0 #fff, 0 -4px 0 #fff, 4px 0 0 #fff, -4px 0 0 #fff", transform: `scale(${0.9 + 0.1 * pop(f, 0, 8)}) rotate(-2deg)` }}>
          牛25頭 <span style={{ color: RED }}>vs</span><br /><span style={{ color: DEEPG }}>伸びつづける草</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 84, color: K.ink, opacity: inn(f, 22, 5), transform: `scale(${pop(f, 22, 8)})`, textShadow: "0 5px 0 #fff" }}>何日で食べつくす？</div>
        {f >= 4 && <div style={{ position: "absolute", left: 40, top: 690, fontFamily: G, fontWeight: 700, fontSize: 92, color: "#fff", WebkitTextStroke: `4px ${K.ink}`, transform: `rotate(-8deg) translate(${Math.sin(f * 2.5) * 6}px, 0)`, opacity: win(f, 4, 62, 4) }}>ドドドド…</div>}
        {f >= 30 && <div style={{ position: "absolute", right: 40, top: 880, fontFamily: G, fontWeight: 700, fontSize: 78, color: YEL, WebkitTextStroke: `4px ${DEEPG}`, transform: `rotate(6deg) scale(${pop(f, 30, 7)})` }}>ニョキニョキ！</div>}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1660, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 100, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 52, 8)}) rotate(-3deg)` }}>一手で解ける？</div>
      </AbsoluteFill>
      <CornerBook />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Sx at={0} src="hit" volume={0.6} />
      {[4, 12, 20, 28, 36, 44].map((a) => <Sx key={a} at={a} src="tick" volume={0.35} />)}
      <Sx at={30} src="pop" volume={0.45} />
      <Sx at={52} src="hit" volume={0.55} />
      <Sx at={s(T_SLOW) - 14} src="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ the body: card, ledger, cows
const A1 = s(11.0), A2 = s(13.0), A3 = s(15.8); // the three answers land
const BX = 200, PX = 4; // ledger: left edge, px per unit (200 → 800 px)
const RA = 792, RB = 930, RH = 90; // ledger rows ア, イ (top y), row height

function Card() {
  const f = useCurrentFrame();
  const move = f >= s(T_MOVE);
  const rows: [string, string, number][] = [["(1) 草は1日にどれだけ伸びる？", "5", A1], ["(2) はじめの草はどれだけ？", "100", A2], ["(3) 牛25頭なら何日で食べつくす？", "5日", A3]];
  return (
    <div style={{ position: "absolute", left: 50, top: 236, width: 980, height: 372, background: "#fff", borderRadius: 26, border: `5px solid ${K.ink}`, boxShadow: "0 12px 0 rgba(46,125,50,0.3)", fontFamily: G, color: K.ink, overflow: "hidden" }}>
      {!move ? (
        <div style={{ position: "absolute", left: 30, right: 24, top: 14, fontSize: 35, lineHeight: 1.42 }}>
          草が<b>毎日同じ量ずつ伸びる</b>牧場。牛10頭なら<b>20日</b>、<br />15頭なら<b>10日</b>で草を食べつくします。<br /><span style={{ fontSize: 30, color: K.muted }}>（牛1頭が1日に食べる量を1とする）</span>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 152, background: K.orangeSoft, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(f, s(T_MOVE), 9)})` }}>
            <div style={{ background: K.orange, color: "#fff", fontWeight: 700, fontSize: 36, padding: "4px 22px", borderRadius: 30 }}>最初の一手</div>
            <div style={{ fontWeight: 700, fontSize: 36, color: K.muted }}>1日ずつ計算しない。</div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 62, opacity: inn(f, s(T_MOVE) + 8, 5) }}>2行を<span style={{ color: K.orange }}>上下にならべて引く</span>。</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 158, borderTop: "3px solid #dfe6d8" }}>
        {rows.map(([q, a, at], i) => (
          <div key={i} style={{ height: 70, display: "flex", alignItems: "center", padding: "0 30px", borderBottom: i < 2 ? "2px solid #eef2ea" : "none", background: f >= at && f < at + 16 ? "rgba(243,207,91,0.5)" : "transparent" }}>
            <div style={{ flex: 1, fontSize: 38, fontWeight: 700 }}>{q}</div>
            {f >= at && (
              <div style={{ position: "relative", fontFamily: HANDF, fontWeight: 600, fontSize: 52, color: RED, width: 170, textAlign: "center", transform: `scale(${pop(f, at, 8)})` }}>
                {a}
                <div style={{ position: "absolute", left: 14, right: 14, top: 0, bottom: -2, border: `5px solid ${RED}`, borderRadius: "50%", transform: "rotate(-4deg)" }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const Hand = ({ at, x, y, size = 50, color = "#1f4fb0", children, w = 900 }: { at: number; x: number; y: number; size?: number; color?: string; children: ReactNode; w?: number }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 14], [0, 100], clamp);
  return <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: HANDF, fontWeight: 600, fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-30% ${100 - p}% -30% -2%)` }}>{children}</div>;
};

function Ledger() {
  const f = useCurrentFrame();
  const m = s(T_MOVE);
  const grow = (at: number, w: number) => interpolate(f, [at, at + 14], [0, w], clamp);
  const gone = f >= s(9.7); // はじめ cancels out
  const flashStart = gone && f < s(10.3) ? 0.5 + 0.5 * Math.sin(f * 1.6) : 0;
  const bar = (y: number, at: number, startU: number, growU: number, growLabel: string) => (
    <>
      <div style={{ position: "absolute", left: BX, top: y, width: grow(at, startU * PX), height: RH, background: C_START, borderRadius: "14px 0 0 14px", border: `4px solid ${K.ink}`, boxSizing: "border-box", opacity: gone ? 0.25 : 1, boxShadow: flashStart ? `0 0 0 ${8 * flashStart}px rgba(243,207,91,0.9)` : "none" }}>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: G, fontWeight: 700, fontSize: 40, color: "#fff", opacity: inn(f, at + 8, 6) }}>はじめ{f >= A2 ? " 100" : ""}</div>
      </div>
      <div style={{ position: "absolute", left: BX + startU * PX, top: y, width: grow(at + 10, growU * PX), height: RH, background: C_GROW, borderRadius: "0 14px 14px 0", border: `4px solid ${K.ink}`, borderLeft: "none", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: G, fontWeight: 700, fontSize: 40, color: "#fff", opacity: inn(f, at + 18, 6), whiteSpace: "nowrap" }}>{growLabel}</div>
      </div>
    </>
  );
  if (f < m) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: RA + 6, fontFamily: G, fontWeight: 700, fontSize: 56, color: K.ink }}>ア</div>
      <div style={{ position: "absolute", left: 40, top: RB + 6, fontFamily: G, fontWeight: 700, fontSize: 56, color: K.ink }}>イ</div>
      {bar(RA, m + 10, 100, 100, "20日分")}
      {bar(RB, s(8.0), 100, 50, "10日分")}
      <Hand at={m + 34} x={BX} y={RA - 60} size={42}>10頭×20日 ＝ 200</Hand>
      <Hand at={s(8.0) + 26} x={BX} y={RB + RH + 2} size={42}>15頭×10日 ＝ 150</Hand>
      {gone && f < s(11.6) && (
        <div style={{ position: "absolute", left: BX - 30, top: RA + RH / 2 - 4, width: 100 * PX + 60, height: RB - RA + 8, borderTop: `8px solid ${RED}`, borderBottom: `8px solid ${RED}`, opacity: 0.8 }}>
          <div style={{ position: "absolute", left: 30, top: RB - RA - RH - 4, fontFamily: G, fontWeight: 700, fontSize: 54, color: RED, whiteSpace: "nowrap", transform: `rotate(-4deg) scale(${pop(f, s(9.7), 7)})`, background: "rgba(255,255,255,0.9)", padding: "0 16px", borderRadius: 12 }}>同じだから、消える！</div>
        </div>
      )}
      {f >= s(10.1) && (
        <div style={{ position: "absolute", left: BX + 150 * PX, top: RA - 8, width: 50 * PX, height: RB + RH - RA + 16, border: `6px dashed ${RED}`, borderRadius: 16, transform: `scale(${pop(f, s(10.1), 8)})` }} />
      )}
      <Hand at={s(10.3)} x={110} y={1086} size={52} color={RED}>10日分 ＝ 200−150 ＝ 50 → 1日 5</Hand>
      <Hand at={s(11.7)} x={110} y={1160} size={50}>はじめ ＝ 200 − 5×20 ＝ 100</Hand>
    </>
  );
}

function Herd() {
  const f = useCurrentFrame();
  const at = s(13.4);
  if (f < at) return null;
  const cap = f >= s(14.0);
  return (
    <>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1240, height: 300, background: "rgba(255,255,255,0.6)", borderRadius: 24, opacity: inn(f, at, 6) }} />
      {Array.from({ length: 25 }, (_, i) => {
        const helper = i < 5;
        const j = i - 5, col = j % 5, row = Math.floor(j / 5);
        const x = helper ? 650 + i * 76 : 110 + col * 98;
        const y = helper ? 1322 + (i % 2) * 18 : 1318 + row * 58;
        return <Cow key={i} x={x} y={y} w={helper ? 92 : 84} hat={helper && cap} chew={f / 2 + i} bob={Math.abs(Math.sin((f + i * 4) / 3)) * -4} style={{ opacity: inn(f, at + i, 4) }} />;
      })}
      <Hand at={s(14.1)} x={630} y={1350} size={36} color={RED} w={420}>5頭：毎日の5を食べる係</Hand>
      <Hand at={s(14.8)} x={630} y={1408} size={40} w={420}>20頭：100÷20</Hand>
      <Hand at={s(15.2)} x={630} y={1462} size={50} color={RED} w={420}>＝ 5日</Hand>
    </>
  );
}

function Caption() {
  const f = useCurrentFrame();
  const caps: [number, ReactNode][] = [
    [T_SLOW + 0.3, <>2つの答え、<span style={{ color: RED }}>数がちがう…？</span></>],
    [T_MOVE + 1.0, <>はじめの草は<span style={{ color: C_START }}>同じ</span>。ちがうのは<span style={{ color: C_GROW }}>日数</span>だけ</>],
    [10.3, <>引くと、<span style={{ color: RED }}>はじめの草が消える</span></>],
    [13.4, <>伸びる分は、<span style={{ color: RED }}>係の牛</span>にまかせる</>],
    [T_WHY, null],
  ];
  const i = caps.findIndex((c, j) => f >= s(c[0]) && f < s(caps[j + 1]?.[0] ?? 99));
  if (i < 0 || !caps[i][1]) return null;
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 624, height: 96, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 52, color: K.ink, whiteSpace: "nowrap", transform: `scale(${0.85 + 0.15 * pop(f, s(caps[i][0]), 10)})` }}>{caps[i][1]}</div>
  );
}

function Memo() {
  const f = useCurrentFrame();
  const a = s(T_SLOW), b = s(T_MOVE);
  if (f < a || f >= b + 8) return null;
  const out = interpolate(f, [b - 6, b + 8], [0, 1], clamp);
  const lines = ["10頭×20日＝200", "15頭×10日＝150", "あれ？ 数がちがう…", "1日目、2日目…と数える？"];
  const stamp = a + 66;
  return (
    <div style={{ position: "absolute", left: 90, top: 760, width: 900, height: 470, background: "#f6efcf", borderRadius: 8, boxShadow: "0 18px 40px rgba(0,0,0,0.3)", padding: "26px 40px", transform: `translateX(${-out * out * 1300}px) rotate(${1.2 - out * 8}deg) translateY(${(1 - pop(f, a, 12)) * 80}px)` }}>
      <div style={{ position: "absolute", left: 30, top: -24, background: K.orange, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 30, padding: "4px 18px", borderRadius: 30 }}>よくある下書き</div>
      {lines.map((l, i) => {
        const at = a + 6 + i * 14;
        const p = interpolate(f, [at, at + 12], [0, 100], clamp);
        return <div key={i} style={{ fontFamily: HANDF, fontWeight: 600, fontSize: 52, lineHeight: 1.9, color: i >= 2 ? RED : "#5d6169", whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -2%)` }}>{l}</div>;
      })}
      {f >= stamp && <div style={{ position: "absolute", left: 470, top: 40, border: `10px solid ${RED}`, color: RED, borderRadius: 16, padding: "0 26px", fontFamily: G, fontWeight: 700, fontSize: 92, background: "rgba(255,255,255,0.8)", transform: `rotate(-9deg) scale(${interpolate(f, [stamp, stamp + 6], [2.2, 1], clamp)})`, opacity: inn(f, stamp, 3) }}>時間切れ</div>}
    </div>
  );
}

function Why() {
  const f = useCurrentFrame() - s(T_WHY);
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(14,26,38,${Math.min(0.88, f / 8)})` }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 520, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ display: "inline-block", fontSize: 48, background: K.orange, padding: "6px 30px", borderRadius: 40, transform: `scale(${pop(f, 0, 8)})` }}>なぜ速い？</div>
        <div style={{ fontSize: 92, lineHeight: 1.3, marginTop: 50, transform: `scale(${0.8 + 0.2 * pop(f, 6, 9)})`, opacity: inn(f, 6, 5) }}>引けば、<br /><span style={{ color: YEL }}>はじめの草が消える。</span></div>
        <div style={{ fontSize: 52, lineHeight: 1.5, marginTop: 50, opacity: inn(f, 26, 6), color: "rgba(255,255,255,0.9)" }}>1日ずつ数えなくていい。<br />わからない量は、<span style={{ color: "#6fd08c" }}>引いて消す</span>。</div>
      </div>
    </AbsoluteFill>
  );
}

function Body() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(#e9f7ff, #dff1d8 40%, #cfe8c4)` }}>
      <Grass top={1560} f={f} n={44} y0={1920} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 24px", borderRadius: 40 }}>中学入試　最後の大問</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 22px", borderRadius: 40, border: `3px solid ${K.ink}` }}>第9章「割合と比」より</div>
      </div>
      <Card />
      <Caption />
      <Memo />
      <Ledger />
      <Herd />
      <Why />
      <CornerBook />
      <Sx at={s(T_SLOW)} src="whoosh" volume={0.35} />
      <Sx at={s(T_SLOW) + 66} src="hit" volume={0.55} />
      <Sx at={s(T_MOVE)} src="hit" volume={0.5} />
      <Sx at={s(T_MOVE) + 10} src="pop" volume={0.4} />
      <Sx at={s(8.0)} src="pop" volume={0.4} />
      <Sx at={s(9.7)} src="hit" volume={0.55} />
      {[A1, A2, A3].map((a) => <Sx key={a} at={a} src="chime" volume={0.55} />)}
      <Sx at={s(13.4)} src="whoosh" volume={0.35} />
      <Sx at={s(14.0)} src="pop" volume={0.45} />
      <Sx at={s(T_WHY)} src="hit" volume={0.5} />
    </AbsoluteFill>
  );
}

function Feast() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${SKY}, #e9f7ff)` }}>
      <Grass top={interpolate(f, [0, 30], [1500, 1880], clamp)} f={f} n={44} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 112, lineHeight: 1.2, color: K.ink, textShadow: "0 6px 0 #fff", transform: `scale(${pop(f, 1, 6)}) rotate(-3deg)` }}>25頭、<span style={{ color: RED }}>5日</span>で完食！</div>
      {[0, 1, 2, 3, 4].map((i) => <Cow key={i} x={160 + i * 190} y={1500 - Math.abs(Math.sin((f + i * 5) / 3)) * 60} w={220} chew={f / 2 + i} />)}
    </AbsoluteFill>
  );
}

export function NewtonShort() {
  useBookFonts();
  const hookF = s(T_SLOW);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={s(T_END)}><Body /></Sequence>
      <Sequence durationInFrames={hookF}><Hook /></Sequence>
      <Sequence from={s(T_END)}><AdEnding sp={{ n: N }} intro={<Feast />} /></Sequence>
      <Audio src={staticFile("last15/chip_newton_ad.wav")} volume={(fr: number) => 0.5 * interpolate(fr, [0, 6], [0, 1], clamp) * (fr >= hookF && fr < s(T_END) ? 0.72 : 1)} />
    </AbsoluteFill>
  );
}
