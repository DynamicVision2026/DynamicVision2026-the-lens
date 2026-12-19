import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Chip, Cover, G, HANDF, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";
import { CornerBook, Cover2 } from "./PaperShort";
import DUR from "./cookie_dur.json";

/**
 * 「ツリーのクッキー」Short — 第3章 例題3 (偏差値60〜65・難関校チャレンジ), 1080×1920, voiced (VOICEVOX ずんだもん + 四国めたん).
 *   HOOK      a tree-shaped triangle cookie: ガブッ — the middle is eaten, then the middles of the 3 pieces left.
 *             「食べるほど、まわりが長くなる！？」
 *   PROBLEM   1辺64cm。4回くり返すと、かけらは何個？ 1辺は？ まわりの長さの合計は？
 *   SLOW      counting the pieces one by one → 時間切れ
 *   MOVE      最初の一手：何倍ルールを表にする。個数×3、1辺÷2 → 81個・4cm
 *   PERIMETER 1個12cm×81＝972cm。はじめの192cmの5倍以上
 *   QUESTION  (3) 面積がはじめて4分の1より小さくなるのは第何回？ → コメントで (answer 5, in the next Short)
 *   END       3 s: both books, Amazon
 * Book p.32–33: (1) 81個・4cm (2) 972cm (3) 第5回.
 */
const D = DUR as Record<string, number>;
const GAP = 0.12;
const EXTRA: Record<string, number> = { k03: 0.25, k05: 0.7, k07: 0.35, k09: 0.15, k10: 1.4 };
const ST: Record<string, number> = {};
{
  let t = 0.25;
  for (const id of ["k01", "k02", "k03", "k04", "k05", "k06", "k07", "k08", "k09", "k10", "k11"]) {
    ST[id] = t;
    t += D[id] + GAP + (EXTRA[id] ?? 0);
  }
}
const T_PROB = ST.k04, T_SLOW = ST.k05, T_MOVE = ST.k06, T_PERI = ST.k08, T_Q = ST.k10, T_END = ST.k11;
const END_LEN = Math.max(3.0, D.k11 + 0.9);
export const COOKIE_FRAMES = s(T_END + END_LEN);

const RED = "#d8372b", YEL = "#f3cf5b", PENC = "#1f4fb0", GRN = "#2f8a4f", ZUN = "#3fa35c", MET = "#a0459b";
const SPEAKER: Record<string, "z" | "m"> = { k01: "z", k02: "m", k03: "z", k04: "m", k05: "z", k06: "m", k07: "m", k08: "m", k09: "z", k10: "m", k11: "m" };
const SUB: Record<string, string> = {
  k01: "ツリーのクッキー、真ん中だけ食べるのだ！", k02: "残った3つも、また真ん中。", k03: "食べるほど、まわりが長くなるのだ！？",
  k04: "1辺64cm。4回くり返すと、かけらは何個？", k05: "1個ずつ数えるのだ…", k06: "最初の一手。何倍ルールを、表にする。",
  k07: "個数は3倍、1辺は半分。81個、1辺4cm。", k08: "まわりは、12×81で972cm。はじめの5倍以上！", k09: "本当に長くなったのだ！",
  k10: "では問題。面積が4分の1より小さくなるのは、第何回？コメントで！", k11: "この本の、第3章より。",
};

type P = [number, number];
type Tr = [P, P, P];
const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const pts = (t: Tr) => t.map((p) => p.join(",")).join(" ");
const cen = (t: Tr): P => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
function level(t: Tr, n: number): Tr[] {
  if (n === 0) return [t];
  const [a, b, c] = t, ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
  return [...level([a, ab, ca], n - 1), ...level([ab, b, bc], n - 1), ...level([ca, bc, c], n - 1)];
}
const holes = (t: Tr, n: number): Tr[] => level(t, n - 1).map(([a, b, c]) => [mid(a, b), mid(b, c), mid(c, a)] as Tr);
const tri = (cx: number, top: number, side: number): Tr => [[cx, top], [cx - side / 2, top + side * 0.866], [cx + side / 2, top + side * 0.866]];

// sprinkles: fixed points inside the unit triangle (barycentric), drawn in each cookie's coordinates
const SPR = Array.from({ length: 150 }, (_, i) => {
  let u = ((i * 0.618034) % 1), v = ((i * 0.41421 + 0.13) % 1);
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  return { u, v, c: ["#ff5a5f", "#ffd34d", "#ffffff", "#6ab7ff", "#ff9bd0"][i % 5], r: (i * 37) % 180 };
});

/**
 * The cookie. `lv` = levels fully eaten; `bite` 0..1 animates the next level's holes growing; `glow` outlines every
 * remaining piece in yellow (the perimeter).
 */
function Cookie({ t, lv, bite = 0, glow = 0, id, dark = false }: { t: Tr; lv: number; bite?: number; glow?: number; id: string; dark?: boolean }) {
  const f = useCurrentFrame();
  const done = lv === 0 ? [] : Array.from({ length: lv }, (_, i) => holes(t, i + 1)).flat();
  const next = bite > 0 ? holes(t, lv + 1) : [];
  const [A, B, C] = t;
  const side = B[0] < C[0] ? C[0] - B[0] : 1;
  const sp = (u: number, v: number): P => [A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v];
  const scaleAt = (h: Tr, k: number) => { const c = cen(h); return `translate(${c[0]} ${c[1]}) scale(${k}) translate(${-c[0]} ${-c[1]})`; };
  const pieces = level(t, lv);
  const edge = Math.max(2.5, side / 140);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect x={0} y={0} width={1080} height={1920} fill="#fff" />
          {done.map((h, i) => <polygon key={i} points={pts(h)} fill="#000" />)}
          {next.map((h, i) => <polygon key={`n${i}`} points={pts(h)} fill="#000" transform={scaleAt(h, bite)} />)}
        </mask>
      </defs>
      <g mask={`url(#m-${id})`}>
        <polygon points={pts(t)} fill="#b9783f" transform="translate(8 14)" opacity={0.45} />
        <polygon points={pts(t)} fill="#3d9a5b" stroke="#f4e7d0" strokeWidth={edge * 3} strokeLinejoin="round" />
        {SPR.map((q, i) => { const p = sp(q.u, q.v); return <rect key={i} x={p[0] - side / 90} y={p[1] - side / 260} width={side / 45} height={side / 130} rx={side / 260} fill={q.c} transform={`rotate(${q.r} ${p[0]} ${p[1]})`} />; })}
        {pieces.map((pc, i) => <polygon key={i} points={pts(pc)} fill="none" stroke="#f4e7d0" strokeWidth={edge} strokeLinejoin="round" opacity={0.9} />)}
      </g>
      {glow > 0 && pieces.map((pc, i) => <polygon key={`g${i}`} points={pts(pc)} fill="none" stroke={YEL} strokeWidth={edge * 2.2} strokeLinejoin="round" opacity={glow} strokeDasharray={`${side / 30} ${side / 60}`} strokeDashoffset={-f * 3} />)}
      {/* crumbs from the bite */}
      {bite > 0 && bite < 1 && next.slice(0, 27).map((h, i) => {
        const c = cen(h);
        return Array.from({ length: 3 }, (_, j) => <circle key={`${i}-${j}`} cx={c[0] + Math.cos(i * 2.1 + j * 2.4) * bite * 90} cy={c[1] + Math.sin(i * 2.1 + j * 2.4) * bite * 70 + bite * bite * 120} r={side / 110} fill={dark ? "#e8c48a" : "#b9783f"} opacity={1 - bite} />);
      })}
    </svg>
  );
}

const Sx = ({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={70} layout="none"><Audio src={staticFile(`last15/sfxp/${src}.wav`)} volume={volume * 0.6} /></Sequence>
);
const Voice = ({ id }: { id: string }) => (
  <Sequence from={s(ST[id])} durationInFrames={s(D[id]) + 6} layout="none"><Audio src={staticFile(`last15/voicek/${id}.wav`)} volume={1} /></Sequence>
);

/** Speaker subtitle at the bottom (sound-off viewers). */
function Subs({ from = 0, to = 99, off = 0 }: { from?: number; to?: number; off?: number }) {
  const f = useCurrentFrame() + off;
  const id = Object.keys(ST).find((k) => f >= s(ST[k]) && f < s(ST[k] + D[k] + 0.1) && ST[k] >= from && ST[k] < to);
  if (!id) return null;
  const z = SPEAKER[id] === "z";
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1610, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
      <div style={{ background: z ? ZUN : MET, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 30, padding: "4px 20px", borderRadius: 30 }}>{z ? "ずんだもん" : "めたん先生"}</div>
      <div style={{ background: "rgba(255,255,255,0.96)", border: `5px solid ${z ? ZUN : MET}`, borderRadius: 24, padding: "14px 26px", fontFamily: G, fontWeight: 700, fontSize: 46, lineHeight: 1.35, color: K.ink, transform: `scale(${0.94 + 0.06 * pop(f, s(ST[id]), 9)})`, transformOrigin: "left center" }}>{SUB[id]}</div>
    </div>
  );
}

// ------------------------------------------------------------ hook
const HT = tri(540, 640, 840);
function Hook() {
  const f = useCurrentFrame();
  const b1 = interpolate(f, [4, 12], [0, 1], clamp);
  const b2at = s(ST.k02) + 6;
  const b2 = interpolate(f, [b2at, b2at + 8], [0, 1], clamp);
  const b3at = s(ST.k02 + D.k02 * 0.6);
  const b3 = interpolate(f, [b3at, b3at + 8], [0, 1], clamp);
  const lv = b3 >= 1 ? 3 : b2 >= 1 ? 2 : b1 >= 1 ? 1 : 0;
  const bite = b3 > 0 && b3 < 1 ? b3 : b2 > 0 && b2 < 1 ? b2 : b1 > 0 && b1 < 1 ? b1 : 0;
  const pAt = s(ST.k03);
  const glow = f >= pAt ? 0.6 + 0.4 * Math.sin(f / 3) : 0;
  const shake = [4, b2at, b3at].some((a) => f >= a && f < a + 6) ? Math.sin(f * 3) * 12 : 0;
  const gab = (at: number, x: number, y: number, r: number) => f >= at && f < at + 22 ? <div style={{ position: "absolute", left: x, top: y, fontFamily: G, fontWeight: 700, fontSize: 104, color: "#fff", WebkitTextStroke: `5px ${RED}`, transform: `rotate(${r}deg) scale(${pop(f, at, 6)})`, opacity: interpolate(f, [at + 14, at + 22], [1, 0], clamp) }}>ガブッ！</div> : null;
  const snow = Array.from({ length: 34 }, (_, i) => ({ x: (i * 211) % 1080, y: ((i * 397) % 1920 + f * (2 + (i % 3))) % 1920, r: 3 + (i % 4) * 2 }));
  const flash = interpolate(f, [s(T_PROB) - 4, s(T_PROB)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0f1c33", transform: `translate(${shake}px,0)` }}>
      {snow.map((p, i) => <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.r * 2, height: p.r * 2, borderRadius: "50%", background: "rgba(255,255,255,0.55)" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: GRN, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 28px", borderRadius: 40 }}>ツリーのクッキー</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 40, padding: "8px 24px", borderRadius: 40 }}>難関校レベル</div>
      </div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 96, lineHeight: 1.2, color: "#fff", transform: `scale(${0.92 + 0.08 * pop(f, 0, 8)})` }}>
        真ん中だけ<br /><span style={{ color: YEL }}>食べ続けたら…</span>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><polygon points="540,560 556,600 598,602 564,626 576,668 540,644 504,668 516,626 482,602 524,600" fill={YEL} stroke="#fff" strokeWidth={3} /></svg>
      <Cookie t={HT} lv={lv} bite={bite} glow={glow} id="hook" dark />
      {gab(4, 70, 900, -12)}{gab(b2at, 560, 980, 9)}{gab(b3at, 90, 1180, -6)}
      {f >= pAt && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: G, fontWeight: 700, lineHeight: 1.2, transform: `scale(${pop(f, pAt, 7)}) rotate(-2deg)` }}>
          <div style={{ fontSize: 76, color: "#fff" }}>食べるほど、</div>
          <div style={{ fontSize: 100, color: YEL, textShadow: "0 8px 0 #000" }}>まわりが長くなる！？</div>
        </div>
      )}
      <CornerBook />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Sx at={0} src="hit" volume={0.5} />
      {[4, b2at, b3at].map((a) => <Sx key={a} at={a} src="pop" volume={0.6} />)}
      <Sx at={pAt} src="riser" volume={0.4} />
      <Sx at={pAt + 10} src="hit" volume={0.5} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ body
const BT = tri(540, 700, 560);
const COLS = [0, 1, 2, 3, 4];
const CNT = [1, 3, 9, 27, 81];
const SIDE = [64, 32, 16, 8, 4];
const colAt = (i: number) => ST.k07 + 0.3 + i * (D.k07 - 0.6) / 4; // the table fills in step with めたん's line
const A1 = s(ST.k07 + D.k07 - 0.2), A2 = s(ST.k08 + D.k08 * 0.62);

function Card() {
  const f = useCurrentFrame();
  const move = f >= s(T_MOVE);
  const row = (label: string, vals: number[], unit: string, op: string, color: string) => (
    <div style={{ display: "flex", alignItems: "center", height: 78, borderTop: "2px solid #eef0f3" }}>
      <div style={{ width: 150, fontSize: 34, fontWeight: 700, paddingLeft: 26, color: K.muted }}>{label}</div>
      {COLS.map((i) => <div key={i} style={{ flex: 1, textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 50, color: i === 4 ? RED : color, opacity: f >= s(colAt(i)) ? 1 : 0, transform: `scale(${f >= s(colAt(i)) ? pop(f, s(colAt(i)), 8) : 0})` }}>{vals[i]}</div>)}
      <div style={{ width: 96, fontSize: 30, fontWeight: 700, color: K.orange, opacity: f >= s(colAt(1)) ? 1 : 0 }}>{op}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 40, top: 236, width: 1000, height: move ? 404 : 400, background: "#fff", borderRadius: 26, border: `5px solid ${K.ink}`, boxShadow: "0 12px 0 rgba(0,0,0,0.12)", fontFamily: G, color: K.ink, overflow: "hidden" }}>
      {!move ? (
        <div style={{ padding: "20px 30px", fontSize: 37, lineHeight: 1.5 }}>
          1辺<b>64cm</b>の正三角形。辺のまん中を結んだ<b>中央の正三角形をくりぬく</b>。残った正三角形にも、同じ操作をくり返す。
          <div style={{ marginTop: 10, fontWeight: 700, fontSize: 36 }}>(1) 4回後、かけらは何個？　1辺は？<br />(2) 4回後、まわりの長さの合計は？</div>
        </div>
      ) : (
        <>
          <div style={{ height: 150, background: K.orangeSoft, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(f, s(T_MOVE), 9)})` }}>
              <div style={{ background: K.orange, color: "#fff", fontWeight: 700, fontSize: 36, padding: "4px 22px", borderRadius: 30 }}>最初の一手</div>
              <div style={{ fontWeight: 700, fontSize: 36, color: K.muted }}>1個ずつ数えない。</div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 58, opacity: inn(f, s(T_MOVE) + 8, 5) }}><span style={{ color: K.orange }}>何倍ルール</span>を表にする。</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", height: palette.h, background: "#f7f8fa" }}>
            <div style={{ width: 150, fontSize: 34, fontWeight: 700, paddingLeft: 26, color: K.muted }}>回数</div>
            {COLS.map((i) => <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 38, fontWeight: 700 }}>{i}</div>)}
            <div style={{ width: 96 }} />
          </div>
          {row("個数", CNT, "", "×3", PENC)}
          {row("1辺", SIDE, "", "÷2", GRN)}
        </>
      )}
    </div>
  );
}
const palette = { h: 96 };

function Figure() {
  const f = useCurrentFrame();
  let lv = 0, bite = 0;
  if (f < s(T_MOVE)) { lv = 2; }
  else if (f < s(ST.k08)) {
    const k = COLS.filter((i) => f >= s(colAt(i))).length - 1;
    lv = Math.max(0, k);
    const nx = s(colAt(Math.min(4, k + 1)));
    bite = k < 4 ? interpolate(f, [nx - 8, nx], [0, 1], clamp) : 0;
    if (bite >= 1) { lv += 1; bite = 0; }
  } else lv = 4;
  const glow = f >= s(T_PERI) && f < s(T_Q) ? 0.65 + 0.35 * Math.sin(f / 3) : 0;
  return <Cookie t={BT} lv={lv} bite={bite} glow={glow} id="body" />;
}

/** One handwritten line under the figure, revealed left to right. */
function Calc({ at, until, color = PENC, children, top = 1480 }: { at: number; until: number; color?: string; children: ReactNode; top?: number }) {
  const f = useCurrentFrame();
  if (f < s(at) || f >= s(until)) return null;
  const p = interpolate(f, [s(at), s(at) + 22], [0, 100], clamp);
  return <div style={{ position: "absolute", left: 0, right: 0, top, height: 100, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 60, color, whiteSpace: "nowrap", clipPath: `inset(-30% ${100 - p}% -30% 0)` }}>{children}</div>;
}

function Answer({ at, until = 1e9, text, top }: { at: number; until?: number; text: string; top: number }) {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", transform: `scale(${pop(f, at, 8)}) rotate(-3deg)`, fontFamily: HANDF, fontWeight: 600, fontSize: 60, color: RED, padding: "6px 34px", background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>
        {text}
        <div style={{ position: "absolute", left: -4, right: -4, top: -6, bottom: -6, border: `6px solid ${RED}`, borderRadius: "50%" }} />
      </div>
    </div>
  );
}

function Memo() {
  const f = useCurrentFrame();
  const a = s(T_SLOW), b = s(T_MOVE);
  if (f < a || f >= b + 8) return null;
  const out = interpolate(f, [b - 6, b + 8], [0, 1], clamp);
  const nums = Array.from({ length: 30 }, (_, i) => i + 1);
  const shown = Math.floor(interpolate(f, [a + 4, b - 22], [0, 30], clamp));
  const stamp = b - 24;
  return (
    <div style={{ position: "absolute", left: 80, top: 860, width: 920, height: 520, background: "#f6efcf", borderRadius: 8, boxShadow: "0 18px 40px rgba(0,0,0,0.3)", padding: "34px 40px", transform: `translateX(${-out * out * 1300}px) rotate(${1.2 - out * 8}deg) translateY(${(1 - pop(f, a, 12)) * 80}px)` }}>
      <div style={{ position: "absolute", left: 30, top: -24, background: K.orange, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 30, padding: "4px 18px", borderRadius: 30 }}>よくある下書き</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 22px", fontFamily: HANDF, fontWeight: 600, fontSize: 52, color: "#5d6169" }}>
        {nums.slice(0, shown).map((n) => <span key={n}>{n}</span>)}
        {shown >= 30 && <span style={{ color: RED }}>…あと何個？</span>}
      </div>
      {f >= stamp && <div style={{ position: "absolute", left: 470, top: 300, border: `10px solid ${RED}`, color: RED, borderRadius: 16, padding: "0 26px", fontFamily: G, fontWeight: 700, fontSize: 92, background: "rgba(255,255,255,0.85)", transform: `rotate(-9deg) scale(${interpolate(f, [stamp, stamp + 6], [2.2, 1], clamp)})`, opacity: inn(f, stamp, 3) }}>時間切れ</div>}
    </div>
  );
}

function Peri() {
  const f = useCurrentFrame();
  const a = s(T_PERI);
  if (f < a || f >= s(T_Q)) return null;
  const grow = interpolate(f, [a + 30, a + 60], [0, 1], clamp);
  const z = s(ST.k09);
  return (
    <>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1316, fontFamily: G, fontWeight: 700, color: K.ink, opacity: inn(f, a + 26, 6) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32 }}>
          <div style={{ width: 150 }}>はじめ</div>
          <div style={{ height: 34, width: 620 * (192 / 972), background: "#9aa3b5", borderRadius: 8 }} />
          <div>192cm</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, marginTop: 12 }}>
          <div style={{ width: 150 }}>4回後</div>
          <div style={{ height: 34, width: 620 * grow, background: YEL, border: `3px solid ${K.ink}`, borderRadius: 8 }} />
          <div style={{ color: RED, opacity: grow }}>972cm</div>
        </div>
      </div>
      {f >= z && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 120, color: RED, textShadow: "0 0 18px #fff, 0 6px 0 #fff", transform: `scale(${pop(f, z, 6)}) rotate(-4deg)` }}>5倍以上！</div>
      )}
    </>
  );
}

function Question() {
  const f = useCurrentFrame() - s(T_Q);
  if (f < 0) return null;
  const pulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <AbsoluteFill style={{ background: `rgba(14,26,38,${Math.min(0.93, f / 8)})` }}>
      <div style={{ position: "absolute", left: 50, right: 50, top: 300, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ display: "inline-block", fontSize: 52, background: RED, padding: "8px 36px", borderRadius: 50, transform: `scale(${pop(f, 0, 8)})` }}>では、問題！</div>
        <div style={{ fontSize: 66, lineHeight: 1.4, marginTop: 50, opacity: inn(f, 6, 6) }}>色の部分の面積が、<br />はじめて<span style={{ color: YEL }}>元の4分の1</span>より<br />小さくなるのは、<br /><span style={{ color: YEL, fontSize: 96 }}>第何回のあと？</span></div>
        <div style={{ fontSize: 40, marginTop: 40, color: "rgba(255,255,255,0.85)", opacity: inn(f, 26, 6) }}>ヒント：1回で、面積は <span style={{ color: "#6fd08c" }}>4分の3倍</span></div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 18, marginTop: 60, fontSize: 64, background: "#fff", color: K.ink, padding: "14px 44px", borderRadius: 60, transform: `scale(${pop(f, 36, 8) * pulse})` }}>💬 答えはコメントで！</div>
      </div>
    </AbsoluteFill>
  );
}

function Body() {
  return (
    <AbsoluteFill style={{ background: "#f7f4ec", backgroundImage: "radial-gradient(#d9d1bc 2.4px, transparent 2.4px)", backgroundSize: "36px 36px" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 16 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 24px", borderRadius: 40 }}>偏差値60〜65</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 36, padding: "6px 22px", borderRadius: 40, border: `3px solid ${K.ink}` }}>第3章より</div>
      </div>
      <Card />
      <Figure />
      <Answer at={A1} until={s(T_PERI)} text="(1) 81個・1辺4cm" top={1220} />
      <Calc at={ST.k08} until={T_Q} color={RED} top={1200}>1個 4×3＝12cm　12×81 ＝ 972cm</Calc>
      <Answer at={A2} text="(2) 972cm" top={1452} />
      <Peri />
      <Memo />
      <Question />
      <Subs from={T_PROB} />
      <CornerBook />
      <Sx at={s(T_PROB)} src="whoosh" volume={0.4} />
      <Sx at={s(T_MOVE) - 24} src="hit" volume={0.55} />
      <Sx at={s(T_MOVE)} src="hit" volume={0.5} />
      {COLS.map((i) => <Sx key={i} at={s(colAt(i))} src="pop" volume={0.45} />)}
      <Sx at={A1} src="chime" volume={0.55} />
      <Sx at={s(T_PERI)} src="whoosh" volume={0.35} />
      <Sx at={A2} src="chime" volume={0.6} />
      <Sx at={s(ST.k09)} src="hit" volume={0.5} />
      <Sx at={s(T_Q)} src="hit" volume={0.5} />
      <Sx at={s(T_Q) + 36} src="pop" volume={0.5} />
    </AbsoluteFill>
  );
}

// ------------------------------------------------------------ 3-second book ending
function BookEnd() {
  const f = useCurrentFrame();
  const b1 = pop(f, 2, 9), b2 = pop(f, 8, 9);
  const Y = ({ children }: { children: ReactNode }) => <span style={{ color: YEL }}>{children}</span>;
  const lab: CSSProperties = { position: "absolute", width: 520, top: 984, fontFamily: G, fontWeight: 700, color: "#fff", textAlign: "center" };
  return (
    <AbsoluteFill style={{ background: K.night }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 36%, rgba(243,207,91,0.16) 0deg 10deg, transparent 10deg 20deg)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 36%, transparent 30%, ${K.night} 78%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 62, color: "#fff" }}>この解き方は<Y>第1巻・第3章</Y>に。</div>
      <div style={{ position: "absolute", left: 590, top: 306, transform: `translateX(${(1 - b2) * 500}px) rotate(6deg)` }}><Cover2 w={424} /></div>
      <div style={{ position: "absolute", left: 76, top: 250, transform: `scale(${0.3 + 0.7 * b1}) rotate(-5deg)` }}><Cover w={500} style={{ boxShadow: "0 50px 110px rgba(0,0,0,0.75)" }} /></div>
      <div style={{ ...lab, left: 40 }}><div style={{ display: "inline-block", fontSize: 34, background: RED, padding: "4px 22px", borderRadius: 40 }}>第1巻</div><div style={{ fontSize: 46, marginTop: 10 }}>48題で<Y>解き方</Y>を学ぶ</div></div>
      <div style={{ ...lab, left: 540 }}><div style={{ display: "inline-block", fontSize: 34, background: "#2f9e6a", padding: "4px 22px", borderRadius: 40 }}>第2巻</div><div style={{ fontSize: 46, marginTop: 10 }}>実践100題で<Y>解き切る</Y></div></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={{ transform: `scale(${pop(f, 14, 8)})` }}><Chip style={{ fontSize: 76, padding: "14px 60px" }}>Amazonで発売中</Chip></div>
        <div style={{ opacity: inn(f, 20, 8) }}><SearchPill q="最後の15分 最初の一手" scale={1.05} /></div>
      </div>
      <Subs from={T_END} off={s(T_END)} />
      <Sx at={0} src="whoosh" volume={0.4} />
      <Sx at={14} src="chime" volume={0.5} />
    </AbsoluteFill>
  );
}

export function CookieShort() {
  useBookFonts();
  const ids = Object.keys(ST);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={s(T_END)}><Body /></Sequence>
      <Sequence durationInFrames={s(T_PROB)}><Hook /></Sequence>
      <Sequence from={s(T_END)}><BookEnd /></Sequence>
      {ids.map((id) => <Voice key={id} id={id} />)}
      <Audio src={staticFile("last15/music_cookie.wav")} volume={(fr: number) => 0.32 * interpolate(fr, [0, 4], [0, 1], clamp) * (fr >= s(T_SLOW) && fr < s(T_MOVE) ? 0.6 : 1)} />
    </AbsoluteFill>
  );
}
