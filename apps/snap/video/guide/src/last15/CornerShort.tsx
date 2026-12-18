import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { G, HANDF, K, clamp, inn, pop, s, useBookFonts, win } from "./kit";
import { AD_END, AdEnding, CornerBook } from "./PaperShort";

/**
 * 「真ん中の三角形」ad Short — 第2章 例題3 (偏差値60〜65・難関校チャレンジ), 1080×1920, ~31.4 s, music + sound only.
 *   HOOK (0–2.8 s)    a 120 cm² triangle: three corners are sliced off (スパッ×3) — 「真ん中、何cm²？」
 *   SLOW (2.8–6.6)    looking for the base and height of DEF, drawing helper lines → 時間切れ
 *   FIRST MOVE        すみは隣辺比（2辺の比のかけ算）、真ん中は全体から引く
 *                     ADF＝120×2/5×2/3＝32, BDE＝120×3/5×1/4＝18, CEF＝120×3/4×1/3＝30 → DEF＝120−80＝40 ＝ 全体の1/3
 *   WHY (20.4–23.4)   「すみは かけ算、真ん中は 引き算。高さはいらない。」
 *   END               shared two-book Amazon ending, opened by 「真ん中＝40cm²。ちょうど3分の1！」
 * Answers (book p.22–23): (1) 32・18・30 cm²  (2) 40 cm², 3分の1. The Book 1 cover sits in the corner from frame 0.
 */
const T_SLOW = 2.8, T_MOVE = 6.6, T_WHY = 20.4, T_END = 23.4;
export const CORNER_FRAMES = s(T_END) + s(AD_END);
const RED = "#d8372b", YEL = "#f3cf5b", PENC = "#1f4fb0";
const CA_ = "#e5793b", CB_ = "#3b7dd8", CC_ = "#2f9e6a", MID = "#f3cf5b";
const N = 4; // 大問4

// triangle (px): A top, B bottom-left, C bottom-right; AD:DB=2:3, BE:EC=1:3, CF:FA=1:2
type P = [number, number];
const A: P = [540, 790], B: P = [150, 1390], C: P = [930, 1390];
const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const D = lerp(A, B, 2 / 5), E = lerp(B, C, 1 / 4), F = lerp(C, A, 1 / 3);
const pts = (...ps: P[]) => ps.map((p) => p.join(",")).join(" ");
const cen = (...ps: P[]): P => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
const MIDC = cen(D, E, F);

const Sx = ({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={70} layout="none"><Audio src={staticFile(`last15/sfxp/${src}.wav`)} volume={volume * 0.7} /></Sequence>
);

/** Stacked fraction: b分のa. */
const Fr = ({ a, b, size }: { a: number; b: number; size: number }) => (
  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", fontSize: size * 0.62, lineHeight: 1, margin: "0 6px" }}>
    <span>{a}</span><span style={{ width: "100%", borderTop: `${Math.max(3, size * 0.06)}px solid currentColor`, margin: "2px 0" }} /><span>{b}</span>
  </span>
);

/** The triangle with its tick marks. `off` pushes each corner piece outward (0 = in place). */
function Tri({ f, offA = 0, offB = 0, offC = 0, fillA, fillB, fillC, fillM, nums = {}, dark = false, pizza = true }: { f: number; offA?: number; offB?: number; offC?: number; fillA?: string; fillB?: string; fillC?: string; fillM?: string; nums?: { a?: ReactNode; b?: ReactNode; c?: ReactNode; m?: ReactNode }; dark?: boolean; pizza?: boolean }) {
  const ink = dark ? "#fff" : K.ink;
  const pep: P[] = [[540, 900], [470, 1010], [600, 1050], [330, 1200], [520, 1170], [690, 1240], [250, 1330], [430, 1320], [610, 1340], [800, 1330], [740, 1140], [400, 1100]];
  const piece = (ps: P[], off: number, fill: string | undefined, rot: number, key: string, crust?: [P, P]) => {
    const c = cen(...ps), v: P = [c[0] - MIDC[0], c[1] - MIDC[1]], L = Math.hypot(v[0], v[1]) || 1;
    const dx = (v[0] / L) * off, dy = (v[1] / L) * off;
    return (
      <g key={key} transform={`translate(${dx} ${dy}) rotate(${rot * off * 0.06} ${c[0]} ${c[1]})`}>
        <clipPath id={`cl-${key}`}><polygon points={pts(...ps)} /></clipPath>
        <polygon points={pts(...ps)} fill={pizza ? "#f8cf5e" : fill ?? "transparent"} />
        {pizza && <g clipPath={`url(#cl-${key})`}>{pep.map((q, i) => <g key={i}><circle cx={q[0]} cy={q[1]} r={34} fill="#c8402f" /><circle cx={q[0] - 9} cy={q[1] - 8} r={6} fill="#e0705f" /><circle cx={q[0] + 10} cy={q[1] + 6} r={5} fill="#a8301f" /></g>)}</g>}
        {pizza && fill && <polygon points={pts(...ps)} fill={fill} opacity={0.35} />}
        {pizza && crust && <line x1={crust[0][0]} y1={crust[0][1]} x2={crust[1][0]} y2={crust[1][1]} stroke="#c98a3b" strokeWidth={30} strokeLinecap="round" />}
        <polygon points={pts(...ps)} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };
  const ticks = (p: P, q: P, n: number) => Array.from({ length: n - 1 }, (_, i) => {
    const m = lerp(p, q, (i + 1) / n), d: P = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]), nx = -d[1] / L, ny = d[0] / L;
    return <line key={`${p[0]}${i}`} x1={m[0] - nx * 12} y1={m[1] - ny * 12} x2={m[0] + nx * 12} y2={m[1] + ny * 12} stroke={ink} strokeWidth={4} opacity={0.6} />;
  });
  const lab = (t: string, p: P, dx: number, dy: number) => <text x={p[0] + dx} y={p[1] + dy} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={46} fill={ink}>{t}</text>;
  const num = (n: ReactNode, p: P) => n === undefined ? null : (
    <foreignObject x={p[0] - 160} y={p[1] - 40} width={320} height={80}><div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: G, fontWeight: 700, fontSize: 50, color: K.ink, background: "rgba(255,255,255,0.92)", borderRadius: 18, padding: "0 14px", border: `3px solid ${K.ink}`, whiteSpace: "nowrap" }}>{n}</div></div></foreignObject>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {piece([D, E, F], 0, fillM, 0, "m")}
      {piece([A, D, F], offA, fillA, -1, "a")}
      {piece([B, D, E], offB, fillB, 1, "b", [B, E])}
      {piece([C, E, F], offC, fillC, 1, "c", [E, C])}
      {offA + offB + offC === 0 && <>{ticks(A, B, 5)}{ticks(B, C, 4)}{ticks(C, A, 3)}</>}
      {lab("A", A, 0, -22)}{lab("B", B, -34, 30)}{lab("C", C, 34, 30)}
      {lab("D", D, -42, 8)}{lab("E", E, 0, 54)}{lab("F", F, 40, 8)}
      {num(nums.a, cen(A, D, F))}{num(nums.b, cen(B, D, E))}{num(nums.c, cen(C, E, F))}{num(nums.m, MIDC)}
    </svg>
  );
}

// ------------------------------------------------------------ hook: three slashes
function Hook() {
  const f = useCurrentFrame();
  const cut = (at: number) => interpolate(f, [at, at + 10], [0, 1], clamp);
  const oA = cut(16) * 150, oB = cut(30) * 150, oC = cut(44) * 150;
  const slash = (at: number, x1: number, y1: number, x2: number, y2: number) => {
    const p = interpolate(f, [at - 4, at + 2], [0, 1], clamp);
    return f >= at - 4 && f < at + 10 ? <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={interpolate(f, [at + 2, at + 10], [1, 0], clamp)} /> : null;
  };
  const flash = interpolate(f, [s(T_SLOW) - 4, s(T_SLOW)], [0, 1], clamp);
  const glow = f >= 50 ? 0.5 + 0.5 * Math.sin(f / 2.5) : 0;
  const sp = (at: number, x: number, y: number, r: number) => f >= at && f < at + 22 ? <div style={{ position: "absolute", left: x, top: y, fontFamily: G, fontWeight: 700, fontSize: 92, color: YEL, WebkitTextStroke: `4px ${K.ink}`, transform: `rotate(${r}deg) scale(${pop(f, at, 6)})`, opacity: win(f, at, at + 22, 4) }}>スパッ！</div> : null;
  return (
    <AbsoluteFill style={{ background: K.night, transform: `translate(${[16, 30, 44].some((a) => f >= a && f < a + 5) ? Math.sin(f * 3) * 12 : 0}px, 0)` }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 1.2}deg at 50% 62%, rgba(243,207,91,0.10) 0deg 9deg, transparent 9deg 18deg)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 28px", borderRadius: 40 }}>三角ピザ 120cm²</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 24px", borderRadius: 40 }}>難関校レベル</div>
      </div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 92, lineHeight: 1.22, color: "#fff", transform: `scale(${0.9 + 0.1 * pop(f, 0, 8)})` }}>
        3人がすみを1つずつ。<br /><span style={{ color: YEL }}>真ん中は何cm²？</span>
      </div>
      <Tri f={f} dark offA={oA} offB={oB} offC={oC} fillM={glow ? `rgba(255,255,255,${glow * 0.45})` : undefined} nums={{ a: f >= 22 ? "兄" : undefined, b: f >= 36 ? "姉" : undefined, c: f >= 50 ? "弟" : undefined, m: f >= 54 ? "？" : undefined }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 54, color: "rgba(255,255,255,0.85)" }}>だれのピースが、いちばん大きい？</div>
      {slash(16, 300, 980, 860, 1130)}{slash(30, 210, 1090, 420, 1440)}{slash(44, 920, 1150, 300, 1440)}
      {sp(16, 70, 700, -12)}{sp(30, 30, 1520, 8)}{sp(44, 640, 1520, -6)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1640, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 100, color: YEL, textShadow: "0 8px 0 #000", transform: `scale(${pop(f, 58, 8)}) rotate(-3deg)` }}>一手でわかる？</div>
      <CornerBook />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Sx at={0} src="hit" volume={0.6} />
      {[16, 30, 44].map((a) => <Sx key={a} at={a} src="whoosh" volume={0.55} />)}
      {[18, 32, 46].map((a) => <Sx key={a} at={a} src="hit" volume={0.45} />)}
      <Sx at={58} src="pop" volume={0.5} />
      <Sx at={s(T_SLOW) - 14} src="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ the body
const SA = 7.6, SB = 10.6, SC = 13.6, SM = 16.6; // each corner step, then the subtraction
const A1 = s(SC + 2.4), A2 = s(SM + 2.2);

function Card() {
  const f = useCurrentFrame();
  const move = f >= s(T_MOVE);
  return (
    <div style={{ position: "absolute", left: 50, top: 236, width: 980, height: 360, background: "#fff", borderRadius: 26, border: `5px solid ${K.ink}`, boxShadow: "0 12px 0 rgba(0,0,0,0.12)", fontFamily: G, color: K.ink, overflow: "hidden" }}>
      {!move ? (
        <div style={{ position: "absolute", left: 30, right: 24, top: 16, fontSize: 36, lineHeight: 1.45 }}>
          面積<b>120cm²</b>の三角形ABC。<br /><b>AD：DB＝2：3</b>、<b>BE：EC＝1：3</b>、<b>CF：FA＝1：2</b>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: K.orangeSoft, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(f, s(T_MOVE), 9)})` }}>
            <div style={{ background: K.orange, color: "#fff", fontWeight: 700, fontSize: 36, padding: "4px 22px", borderRadius: 30 }}>最初の一手</div>
            <div style={{ fontWeight: 700, fontSize: 36, color: K.muted }}>高さは探さない。</div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 56, opacity: inn(f, s(T_MOVE) + 8, 5) }}>すみは<span style={{ color: K.orange }}>かけ算</span>、真ん中は<span style={{ color: K.orange }}>引き算</span>。</div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 156, borderTop: "3px solid #e4e7ec" }}>
        {([["(1) 3つのすみの三角形は何cm²？", "32・18・30", A1], ["(2) 真ん中の三角形DEFは何cm²？", "40", A2]] as [string, string, number][]).map(([q, a, at], i) => (
          <div key={i} style={{ height: 96, display: "flex", alignItems: "center", padding: "0 30px", borderBottom: i < 1 ? "2px solid #eef0f3" : "none", background: f >= at && f < at + 16 ? "rgba(243,207,91,0.5)" : "transparent" }}>
            <div style={{ flex: 1, fontSize: 38, fontWeight: 700 }}>{q}</div>
            {f >= at && (
              <div style={{ position: "relative", fontFamily: HANDF, fontWeight: 600, fontSize: i ? 58 : 44, color: RED, padding: "0 18px", transform: `scale(${pop(f, at, 8)})`, whiteSpace: "nowrap" }}>
                {a}
                <div style={{ position: "absolute", left: 0, right: 0, top: -4, bottom: -4, border: `5px solid ${RED}`, borderRadius: "50%", transform: "rotate(-3deg)" }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Caption() {
  const f = useCurrentFrame();
  const caps: [number, ReactNode][] = [
    [T_SLOW + 0.2, <>入試では<span style={{ color: RED }}>ただの三角形</span>で出る</>],
    [T_MOVE + 0.9, <>すみの三角形は、<span style={{ color: K.orange }}>2辺の比をかけるだけ</span></>],
    [SM, <>真ん中は、<span style={{ color: RED }}>全体からすみを引く</span></>],
    [T_WHY, null],
  ];
  const i = caps.findIndex((c, j) => f >= s(c[0]) && f < s(caps[j + 1]?.[0] ?? 99));
  if (i < 0 || !caps[i][1]) return null;
  return <div style={{ position: "absolute", left: 20, right: 20, top: 614, height: 90, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 54, color: K.ink, whiteSpace: "nowrap", transform: `scale(${0.85 + 0.15 * pop(f, s(caps[i][0]), 10)})` }}>{caps[i][1]}</div>;
}

/** One handwritten line under the figure, revealed left to right. */
function Calc({ at, until, color = PENC, children }: { at: number; until: number; color?: string; children: ReactNode }) {
  const f = useCurrentFrame();
  if (f < s(at) || f >= s(until)) return null;
  const p = interpolate(f, [s(at), s(at) + 22], [0, 100], clamp);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1452, height: 120, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 60, color, whiteSpace: "nowrap", clipPath: `inset(-30% ${100 - p}% -30% 0)` }}>{children}</div>;
}

function Figure() {
  const f = useCurrentFrame();
  if (f < s(T_MOVE)) return <Tri f={f} />;
  const on = (t: number) => f >= s(t);
  const lift = (t: number) => interpolate(f, [s(t), s(t) + 10, s(t) + 70, s(t) + 84], [0, 46, 46, 0], clamp);
  const n = (t: number, v: number | string) => (on(t + 2.0) ? <span style={{ display: "inline-block", transform: `scale(${pop(f, s(t + 2.0), 8)})` }}>{v}</span> : undefined);
  const mGlow = on(SM) ? 0.45 + 0.35 * Math.sin(f / 3) : 0;
  return (
    <Tri f={f} offA={lift(SA)} offB={lift(SB)} offC={lift(SC)}
      fillA={on(SA) ? "rgba(229,121,59,0.55)" : undefined} fillB={on(SB) ? "rgba(59,125,216,0.5)" : undefined} fillC={on(SC) ? "rgba(47,158,106,0.5)" : undefined}
      fillM={on(SM) ? `rgba(243,207,91,${mGlow})` : undefined}
      nums={{ a: n(SA, "兄 32" as unknown as number), b: n(SB, "姉 18" as unknown as number), c: n(SC, "弟 30" as unknown as number), m: on(SM + 1.8) ? <span style={{ color: RED, fontSize: 62, transform: `scale(${pop(f, s(SM + 1.8), 7)})`, display: "inline-block" }}>真ん中 40</span> : undefined }} />
  );
}

function Memo() {
  const f = useCurrentFrame();
  const a = s(T_SLOW), b = s(T_MOVE);
  if (f < a || f >= b + 8) return null;
  const out = interpolate(f, [b - 6, b + 8], [0, 1], clamp);
  const lines = ["DEFの底辺は…？", "高さは…？ 補助線を引く？", "DからEFに垂直に…", "わからない…"];
  const stamp = a + 78;
  return (
    <div style={{ position: "absolute", left: 90, top: 800, width: 900, height: 470, background: "#f6efcf", borderRadius: 8, boxShadow: "0 18px 40px rgba(0,0,0,0.3)", padding: "26px 40px", transform: `translateX(${-out * out * 1300}px) rotate(${1.2 - out * 8}deg) translateY(${(1 - pop(f, a, 12)) * 80}px)` }}>
      <div style={{ position: "absolute", left: 30, top: -24, background: K.orange, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 30, padding: "4px 18px", borderRadius: 30 }}>よくある下書き</div>
      {lines.map((l, i) => {
        const at = a + 8 + i * 16;
        const p = interpolate(f, [at, at + 14], [0, 100], clamp);
        return <div key={i} style={{ fontFamily: HANDF, fontWeight: 600, fontSize: 54, lineHeight: 1.85, color: i >= 3 ? RED : "#5d6169", whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -2%)` }}>{l}</div>;
      })}
      {f >= stamp && <div style={{ position: "absolute", left: 470, top: 250, border: `10px solid ${RED}`, color: RED, borderRadius: 16, padding: "0 26px", fontFamily: G, fontWeight: 700, fontSize: 92, background: "rgba(255,255,255,0.85)", transform: `rotate(-9deg) scale(${interpolate(f, [stamp, stamp + 6], [2.2, 1], clamp)})`, opacity: inn(f, stamp, 3) }}>時間切れ</div>}
    </div>
  );
}

function Why() {
  const f = useCurrentFrame() - s(T_WHY);
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(14,26,38,${Math.min(0.9, f / 8)})` }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 500, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ display: "inline-block", fontSize: 48, background: K.orange, padding: "6px 30px", borderRadius: 40, transform: `scale(${pop(f, 0, 8)})` }}>なぜ速い？</div>
        <div style={{ fontSize: 90, lineHeight: 1.35, marginTop: 50, transform: `scale(${0.8 + 0.2 * pop(f, 6, 9)})`, opacity: inn(f, 6, 5) }}>すみは<span style={{ color: YEL }}>かけ算</span>、<br />真ん中は<span style={{ color: YEL }}>引き算</span>。</div>
        <div style={{ fontSize: 56, lineHeight: 1.5, marginTop: 50, opacity: inn(f, 30, 6), color: "rgba(255,255,255,0.92)" }}>高さも、補助線も、<span style={{ color: "#6fd08c" }}>いらない</span>。</div>
      </div>
    </AbsoluteFill>
  );
}

function Body() {
  return (
    <AbsoluteFill style={{ background: "#f7f4ec", backgroundImage: "radial-gradient(#d9d1bc 2.4px, transparent 2.4px)", backgroundSize: "36px 36px" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 24px", borderRadius: 40 }}>偏差値60〜65</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 22px", borderRadius: 40, border: `3px solid ${K.ink}` }}>第2章より</div>
      </div>
      <Card />
      <Caption />
      <Figure />
      <Calc at={SA} until={SB} color={CA_}>△ADF ＝ 120 ×<Fr a={2} b={5} size={60} />×<Fr a={2} b={3} size={60} />＝ 32</Calc>
      <Calc at={SB} until={SC} color={CB_}>△BDE ＝ 120 ×<Fr a={3} b={5} size={60} />×<Fr a={1} b={4} size={60} />＝ 18</Calc>
      <Calc at={SC} until={SM} color={CC_}>△CEF ＝ 120 ×<Fr a={3} b={4} size={60} />×<Fr a={1} b={3} size={60} />＝ 30</Calc>
      <Calc at={SM} until={T_WHY} color={RED}>120 − (32＋18＋30) ＝ 40</Calc>
      <Memo />
      <Why />
      <CornerBook />
      <Sx at={s(T_SLOW) + 78} src="hit" volume={0.55} />
      <Sx at={s(T_MOVE)} src="hit" volume={0.5} />
      {[SA, SB, SC].map((t) => <Sx key={t} at={s(t)} src="whoosh" volume={0.35} />)}
      {[SA, SB, SC].map((t) => <Sx key={`n${t}`} at={s(t + 2)} src="pop" volume={0.45} />)}
      <Sx at={A1} src="chime" volume={0.55} />
      <Sx at={s(SM)} src="whoosh" volume={0.35} />
      <Sx at={s(SM + 1.8)} src="hit" volume={0.55} />
      <Sx at={A2} src="chime" volume={0.6} />
      <Sx at={s(T_WHY)} src="hit" volume={0.5} />
    </AbsoluteFill>
  );
}

function Reveal() {
  const f = useCurrentFrame();
  const conf = Array.from({ length: 40 }, (_, i) => ({ x: (i * 197) % 1080, d: (i * 7) % 20, c: [YEL, K.orange, "#3fbf6b", "#fff", "#6aa8ff"][i % 5], r: (i * 53) % 360, w: 16 + (i % 4) * 8 }));
  const st: CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: G, fontWeight: 700 };
  return (
    <AbsoluteFill style={{ background: K.night }}>
      <div style={{ ...st, top: 280, fontSize: 96, color: YEL, transform: `scale(${pop(f, 1, 6)}) rotate(-3deg)` }}>残った真ん中が</div>
      <div style={{ ...st, top: 420, fontSize: 110, color: "#fff", opacity: inn(f, 8, 5), transform: `scale(${pop(f, 8, 7)})` }}><span style={{ color: RED }}>いちばん大きい！</span></div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.7 + 0.3 * pop(f, 4, 9)})`, transformOrigin: "50% 60%" }}>
        <Tri f={f} dark fillM={`rgba(255,255,255,${0.35 + 0.25 * Math.sin(f / 2)})`} nums={{ a: "兄 32", b: "姉 18", c: "弟 30", m: <span style={{ color: RED, fontSize: 64 }}>真ん中 40</span> }} />
      </div>
      {conf.map((c, i) => <div key={i} style={{ position: "absolute", left: c.x, top: -40 + (f - c.d) * 34, width: c.w, height: c.w * 0.6, background: c.c, transform: `rotate(${c.r + f * 14}deg)`, opacity: f > c.d ? 1 : 0 }} />)}
    </AbsoluteFill>
  );
}

export function CornerShort() {
  useBookFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={s(T_END)}><Body /></Sequence>
      <Sequence durationInFrames={s(T_SLOW)}><Hook /></Sequence>
      <Sequence from={s(T_END)}><AdEnding sp={{ n: N }} intro={<Reveal />} dir="sfxp" /></Sequence>
      <Audio src={staticFile("last15/music_pizza.wav")} volume={(fr: number) => 0.5 * interpolate(fr, [0, 6], [0, 1], clamp) * (fr >= s(T_SLOW) && fr < s(T_END) ? 0.72 : 1)} />
    </AbsoluteFill>
  );
}
