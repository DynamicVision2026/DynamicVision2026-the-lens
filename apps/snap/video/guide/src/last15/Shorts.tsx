import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Chip, Cover, Cream, G, HANDF, Hand, K, Night, Pad, SearchPill, Sfx, Sound, Sub, clamp, inn, plan, pop, s, useBookFonts, win } from "./kit";

/**
 * 3 Shorts for 『中学受験算数 最後の15分、最初の一手。』 (1080×1920, ~45–55 s): one chapter problem that looks
 * impossible, the book's 「最初の一手」 cracks it in seconds, then the book. Safe zone: content x 60–960, y 170–1560.
 */
export type L15ShortProps = { k: "zero" | "stones" | "trap" };
const SEQ: Record<L15ShortProps["k"], [string, number][]> = {
  zero: [["b01", 0.3], ["b02", 0.3], ["b03", 0.4], ["b04", 0.3], ["b05", 0.3], ["b06", 0.3], ["b07", 0.3], ["e02", 1.7]],
  stones: [["c01", 0.3], ["c02", 0.3], ["c03", 0.4], ["c04", 0.3], ["c05", 0.3], ["c06", 0.3], ["c07", 0.3], ["e02", 0.8]],
  trap: [["d01", 0.3], ["d02", 0.3], ["d03", 0.4], ["d04", 0.3], ["d05", 0.3], ["d06", 0.3], ["d07", 0.3], ["e02", 0.8]],
};
const END_HOLD = s(3.5);
export const l15ShortFrames = (p: L15ShortProps) => plan(SEQ[p.k]).end + END_HOLD;
const TAG: Record<L15ShortProps["k"], string> = { zero: "第4章　整数", stones: "第6章　新しいルール", trap: "第2章　平面図形の比と面積" };

function Top({ k, title }: { k: L15ShortProps["k"]; title: ReactNode }) {
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 170, fontFamily: G, fontWeight: 700 }}>
      <Chip bg={K.ink} style={{ fontSize: 30 }}>{TAG[k]}</Chip>
      <div style={{ fontSize: 66, lineHeight: 1.3, marginTop: 20, color: K.ink }}>{title}</div>
    </div>
  );
}
function FirstMoveBadge({ at, text }: { at: number; text: string }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 170, transform: `scale(${pop(f, at)})`, transformOrigin: "0 0" }}>
      <Chip style={{ fontSize: 40, padding: "12px 34px" }}>最初の一手</Chip>
      <div style={{ fontFamily: G, fontWeight: 700, fontSize: 64, lineHeight: 1.3, marginTop: 18, color: K.ink }}>{text}</div>
    </div>
  );
}
function Stamp({ text, at, until = 1e9, color = K.red, x, y, size = 100, rot = -6 }: { text: string; at: number; until?: number; color?: string; x: number; y: number; size?: number; rot?: number }) {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const p = interpolate(f, [at, at + 6], [2, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, border: `10px solid ${color}`, color, borderRadius: 18, padding: "2px 30px", fontFamily: G, fontWeight: 700, fontSize: size, background: "rgba(255,255,255,0.85)", transform: `rotate(${rot}deg) scale(${p})`, transformOrigin: "0 0", opacity: inn(f, at, 3), whiteSpace: "nowrap" }}>{text}</div>;
}

// ------------------------------------------------------------ ① 0はいくつ？ (100!)
function factorial100() {
  let n = 1n;
  for (let i = 2n; i <= 100n; i++) n *= i;
  return n.toString();
}
const F100 = factorial100(); // 158 digits, ends in 24 zeros
function Zero({ cues }: { cues: Record<string, { from: number; end: number }> }) {
  const f = useCurrentFrame();
  const c = cues;
  const firstMove = f >= c.b03.from;
  const showNum = f < c.b03.from - 4 || f >= c.b07.from;
  const zeroLit = f >= c.b07.from + s(0.4);
  const digits = F100.split("");
  const grid = Array.from({ length: 100 }, (_, i) => i + 1);
  return (
    <Cream>
      {!firstMove && <Top k="zero" title={<>1×2×3×…×100<br />最後に<span style={{ color: K.orange }}>0</span>はいくつ並ぶ？</>} />}
      {firstMove && f < c.b07.from && <FirstMoveBadge at={c.b03.from} text="0は10から。10＝2×5" />}
      {f >= c.b07.from && <Top k="zero" title={<>答えは <span style={{ color: K.orange, fontSize: 96 }}>24個</span></>} />}
      {showNum && (
        <div style={{ position: "absolute", left: 70, top: 520, width: 900, fontFamily: G, fontWeight: 700, fontSize: 60, lineHeight: 1.32, letterSpacing: 1, wordBreak: "break-all", color: K.ink, opacity: inn(f, 6, 12) }}>
          {digits.map((d, i) => {
            const vis = f >= c.b07.from || i < (f - 6) * 3.2;
            const z = i >= digits.length - 24;
            return <span key={i} style={{ opacity: vis ? 1 : 0, color: z && zeroLit ? K.orange : undefined, background: z && zeroLit ? K.orangeSoft : undefined }}>{d}</span>;
          })}
        </div>
      )}
      <Stamp text="全部計算？ 無理" at={c.b02.from + 4} until={c.b03.from - 2} x={150} y={1180} />
      {firstMove && f < c.b07.from && (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 470, display: "flex", justifyContent: "center", gap: 30, fontFamily: G, fontWeight: 700, opacity: win(f, c.b03.from + s(1.4), c.b05.from) }}>
            <Box>0</Box><Op>←</Op><Box>10</Box><Op>＝</Op><Box color={K.muted}>2</Box><Op>×</Op><Box color={K.orange}>5</Box>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 760, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 54, color: K.ink, opacity: win(f, c.b04.from, c.b05.from) }}>
            2は<span style={{ color: K.muted }}>97個</span>もある<br />→ 数えるのは <span style={{ color: K.orange, fontSize: 80 }}>5</span> だけ
          </div>
          <div style={{ position: "absolute", left: 90, top: 450, width: 900, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8, opacity: inn(f, c.b05.from, 10) }}>
            {grid.map((n) => {
              const five = n % 5 === 0;
              const at5 = c.b05.from + s(0.3) + (n / 5) * 3;
              const dbl = n % 25 === 0;
              const atD = c.b06.from + s(2.6) + (n / 25) * 8;
              const lit = five && f >= at5;
              const lit2 = dbl && f >= atD;
              return (
                <div key={n} style={{ height: 74, borderRadius: 10, display: "grid", placeItems: "center", fontFamily: G, fontWeight: 700, fontSize: 30, background: lit2 ? K.orange : lit ? K.yellow : "#fff", color: lit2 ? "#fff" : K.ink, boxShadow: "0 2px 6px rgba(0,0,0,0.08)", transform: `scale(${lit2 ? 0.9 + 0.2 * pop(f, atD, 8) : 1})` }}>
                  {n}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1300, display: "flex", justifyContent: "center", gap: 26, fontFamily: G, fontWeight: 700, fontSize: 64, color: K.ink }}>
            <span style={{ opacity: inn(f, c.b05.from + s(2.6), 8), background: K.yellow, borderRadius: 14, padding: "4px 22px" }}>5の倍数 20個</span>
            <span style={{ opacity: inn(f, c.b06.from + s(5.4), 8), background: K.orange, color: "#fff", borderRadius: 14, padding: "4px 22px" }}>＋4</span>
          </div>
        </>
      )}
      {f >= c.b07.from && <Stamp text="20＋4＝24" at={c.b07.from + s(0.4)} color={K.orange} x={190} y={1220} size={110} rot={-4} />}
      <Sfx at={c.b02.from + 4} src="hit" volume={0.3} />
      <Sfx at={c.b03.from} src="pop" volume={0.45} />
      <Sfx at={c.b07.from + s(0.4)} src="chime" volume={0.45} />
    </Cream>
  );
}
const Box = ({ children, color = K.ink }: { children: ReactNode; color?: string }) => <div style={{ background: "#fff", border: `5px solid ${color}`, color, borderRadius: 18, minWidth: 110, height: 130, display: "grid", placeItems: "center", fontSize: 76, padding: "0 16px" }}>{children}</div>;
const Op = ({ children }: { children: ReactNode }) => <div style={{ fontSize: 66, color: K.ink, display: "grid", placeItems: "center" }}>{children}</div>;

// ------------------------------------------------------------ ② 石取りゲーム
function Stones({ cues }: { cues: Record<string, { from: number; end: number }> }) {
  const f = useCurrentFrame();
  const c = cues;
  // phase 1 (c01–c03): 20 stones in a row grid 5×4; c04: only 4 stones; c05+: 5 groups of 4 with labels
  const grouped = f >= c.c05.from;
  const four = f >= c.c04.from && f < c.c05.from;
  const play = f >= c.c07.from;
  // c07 demo: 20 → opp takes 3 → me 1 → 16 → opp 2 → me 2 → 12 … sped
  const moves = [3, 1, 2, 2, 1, 3, 3, 1, 2, 2]; // pairs sum to 4 → 20,16,12,8,4,0
  const step = play ? Math.min(moves.length, Math.floor((f - c.c07.from - s(0.6)) / 14)) : 0;
  const taken = moves.slice(0, Math.max(0, step)).reduce((a, b) => a + b, 0);
  const n = four ? 4 : 20;
  const stone = (i: number) => {
    let x: number, y: number;
    if (grouped) {
      const g = Math.floor(i / 4), j = i % 4;
      x = 96 + (j % 2) * 74 + g * 182;
      y = 620 + Math.floor(j / 2) * 74;
    } else if (four) {
      x = 300 + i * 130; y = 700;
    } else {
      x = 130 + (i % 5) * 176; y = 560 + Math.floor(i / 5) * 140;
    }
    const gone = play && i >= 20 - taken;
    const byMe = play && gone && (() => { let t = 20, who = 0; for (let m = 0; m < step; m++) { const from = t - moves[m]; if (i >= from && i < t) who = m % 2; t = from; } return who === 1; })();
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: grouped ? 66 : 100, height: grouped ? 66 : 100, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #9aa7b5, #4b5866)", boxShadow: "0 6px 12px rgba(0,0,0,0.25)", opacity: gone ? 0.12 : 1, outline: gone ? `6px solid ${byMe ? K.green : K.red}` : undefined }} />;
  };
  return (
    <Cream>
      {f < c.c03.from && <Top k="stones" title={<>石が20個。交互に<span style={{ color: K.orange }}>1〜3個</span>ずつ。<br />最後の1個を取ったら勝ち。</>} />}
      {f >= c.c03.from && f < c.c06.from && <FirstMoveBadge at={c.c03.from} text="ゴールから、逆に考える" />}
      {f >= c.c06.from && <Top k="stones" title={<>20は負けの数。<br /><span style={{ color: K.green }}>後手</span>を選べば、必ず勝てる。</>} />}
      {Array.from({ length: n }, (_, i) => stone(i))}
      {grouped && [4, 8, 12, 16, 20].map((v, g) => (
        <div key={v} style={{ position: "absolute", left: 96 + g * 182, top: 790, width: 140, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 50, color: K.red, opacity: inn(f, c.c05.from + g * 12, 6) }}>{v}</div>
      ))}
      {four && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 880, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 50, lineHeight: 1.5, color: K.ink }}>
          <div style={{ opacity: inn(f, c.c04.from + s(1.6), 8) }}>自分が1個 → 相手が3個<br />自分が2個 → 相手が2個<br />自分が3個 → 相手が1個</div>
          <div style={{ marginTop: 26, fontSize: 80, color: K.red, opacity: inn(f, c.c04.from + s(6.4), 8) }}>4 ＝ 負けの数</div>
        </div>
      )}
      {f >= c.c02.from && f < c.c03.from && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1190, display: "flex", justifyContent: "center", gap: 50 }}>
          {["先手", "後手"].map((t, i) => <div key={t} style={{ background: i ? K.blue : K.orange, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 72, borderRadius: 24, padding: "20px 60px", transform: `scale(${pop(f, c.c02.from + i * 8)})` }}>{t}？</div>)}
        </div>
      )}
      {f >= c.c06.from && f < c.c07.from && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1190, display: "flex", justifyContent: "center", gap: 50 }}>
          <div style={{ background: "#c9ced6", color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 72, borderRadius: 24, padding: "20px 60px" }}>先手 ✕</div>
          <div style={{ background: K.green, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 72, borderRadius: 24, padding: "20px 60px", transform: `scale(${pop(f, c.c06.from + s(3.6))})` }}>後手 ◎</div>
        </div>
      )}
      {play && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 930, textAlign: "center", fontFamily: G, fontWeight: 700, color: K.ink }}>
          <div style={{ fontSize: 50 }}>相手 + 自分 ＝ いつも <span style={{ color: K.green, fontSize: 80 }}>4</span></div>
          <div style={{ fontSize: 56, marginTop: 20 }}>残り <span style={{ color: K.orange, fontSize: 90 }}>{20 - taken}</span> 個</div>
        </div>
      )}
      {play && step >= moves.length && <Stamp text="最後の1個も自分！" at={c.c07.from + s(0.6) + moves.length * 14} color={K.green} x={120} y={1250} size={84} rot={-4} />}
      <Sfx at={c.c03.from} src="pop" volume={0.45} />
      {play && moves.map((_, m) => <Sfx key={m} at={c.c07.from + s(0.6) + (m + 1) * 14} src="tap" volume={0.4} />)}
    </Cream>
  );
}

// ------------------------------------------------------------ ③ 台形の砂時計
function Trap({ cues }: { cues: Record<string, { from: number; end: number }> }) {
  const f = useCurrentFrame();
  const c = cues;
  // top AD = 3, bottom BC = 5 (120 px per unit), height 420; diagonals meet at O (3:5 from top)
  const A = [270, 0], Dp = [630, 0], B = [150, 420], C = [750, 420];
  const O = [450, 420 * 3 / 8];
  const pts = (...p: number[][]) => p.map((q) => q.join(",")).join(" ");
  const hour = f >= c.d03.from;
  const v = (id: string, at: number) => (f >= at ? 1 : 0) * inn(f, at, 8);
  const top = v("t", c.d05.from + s(1.4)), bot = v("b", c.d05.from + s(3.2)), side = v("s", c.d06.from + s(1.6));
  const done = f >= c.d07.from;
  return (
    <Cream>
      {f < c.d03.from && <Top k="trap" title={<>台形に、2本の対角線。<br /><span style={{ color: K.orange }}>4つの三角形</span>の面積は？</>} />}
      {f >= c.d03.from && f < c.d07.from && <FirstMoveBadge at={c.d03.from} text="平行な線 → 砂時計を見つける" />}
      {done && <Top k="trap" title={<>9＋15＋15＋25＝<span style={{ color: K.orange }}>64</span><br />ぴったり全体の面積！</>} />}
      <svg width={900} height={560} style={{ position: "absolute", left: 90, top: 560, overflow: "visible" }}>
        <g transform="translate(0,40)">
          <polygon points={pts(A, O, Dp)} fill={K.yellow} opacity={top * 0.9} />
          <polygon points={pts(B, O, C)} fill={K.orange} opacity={bot * 0.85} />
          <polygon points={pts(A, B, O)} fill="#9cc3e4" opacity={side * 0.9} />
          <polygon points={pts(Dp, C, O)} fill="#9cc3e4" opacity={side * 0.9} />
          {hour && !done && <polygon points={pts(A, Dp, B, C)} fill="none" stroke={K.orange} strokeWidth={10} strokeLinejoin="round" opacity={0.25 + 0.25 * Math.sin(f / 5)} />}
          <polygon points={pts(A, Dp, C, B)} fill="none" stroke={K.ink} strokeWidth={7} strokeLinejoin="round" />
          <line x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} stroke={K.ink} strokeWidth={5} />
          <line x1={Dp[0]} y1={Dp[1]} x2={B[0]} y2={B[1]} stroke={K.ink} strokeWidth={5} />
          {hour && <line x1={A[0] - 40} y1={0} x2={Dp[0] + 40} y2={0} stroke={K.yellow} strokeWidth={16} strokeLinecap="round" opacity={0.7 * win(f, c.d03.from + s(1), c.d04.end + 10)} />}
          {hour && <line x1={B[0] - 40} y1={420} x2={C[0] + 40} y2={420} stroke={K.yellow} strokeWidth={16} strokeLinecap="round" opacity={0.7 * win(f, c.d03.from + s(1), c.d04.end + 10)} />}
          <text x={450} y={-22} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={46} fill={K.ink}>3 cm</text>
          <text x={450} y={490} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={46} fill={K.ink}>5 cm</text>
          <text x={450} y={74} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={56} fill={K.ink} opacity={top}>9</text>
          <text x={450} y={350} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={64} fill="#fff" opacity={bot}>25</text>
          <text x={290} y={212} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={56} fill={K.ink} opacity={side}>15</text>
          <text x={610} y={212} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={56} fill={K.ink} opacity={side}>15</text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 58, color: K.ink, opacity: win(f, c.d01.from + s(7), c.d03.from) }}>全体 ＝ 64 cm²</div>
      <Stamp text="高さ？ わからない…" at={c.d02.from + 2} until={c.d03.from - 2} x={140} y={1290} size={80} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 60, color: K.ink, opacity: win(f, c.d04.from + s(1.6), c.d05.from + 2) }}>同じ形 → 辺の比 <span style={{ color: K.orange, fontSize: 84 }}>3：5</span></div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 58, color: K.ink, opacity: win(f, c.d05.from + 2, c.d06.from + 2) }}>面積 3×3 ： 5×5 ＝ <span style={{ color: K.orange }}>9：25</span></div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 58, color: K.ink, opacity: win(f, c.d06.from + 2, c.d07.from + 2) }}>左右は 3×5 ＝ <span style={{ color: K.blue }}>15</span></div>
      {done && <Stamp text="高さは、いらなかった" at={c.d07.from + s(3.5)} color={K.green} x={140} y={1230} size={78} rot={-4} />}
      <Sfx at={c.d02.from + 2} src="hit" volume={0.28} />
      <Sfx at={c.d03.from} src="pop" volume={0.45} />
      <Sfx at={c.d05.from + s(1.4)} src="tap" volume={0.4} />
      <Sfx at={c.d05.from + s(3.2)} src="tap" volume={0.4} />
      <Sfx at={c.d06.from + s(1.6)} src="tap" volume={0.4} />
      <Sfx at={c.d07.from + s(3.5)} src="chime" volume={0.45} />
    </Cream>
  );
}

function EndShort({ at }: { at: number }) {
  const f = useCurrentFrame();
  return (
    <Night>
      <div style={{ position: "absolute", left: 60, right: 60, top: 190, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff", fontSize: 58, lineHeight: 1.35, opacity: inn(f, at, 10) }}>
        最初の一手が決まれば、<br /><span style={{ color: K.yellow }}>大問はこわくない。</span>
      </div>
      <div style={{ position: "absolute", left: 230, top: 420, transform: `scale(${0.92 + 0.08 * pop(f, at + 4)})` }}>
        <Cover w={620} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1335, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ opacity: inn(f, at + s(1.8), 8), transform: `scale(${0.9 + 0.1 * pop(f, at + s(1.8))})` }}>
          <Chip style={{ fontSize: 58, padding: "14px 46px" }}>Amazonで発売中</Chip>
        </div>
        <div style={{ opacity: inn(f, at + s(2.8), 8) }}>
          <SearchPill q="最後の15分 最初の一手" scale={1} />
        </div>
      </div>
      <Sfx at={at + s(1.8)} src="chime" volume={0.4} />
    </Night>
  );
}

export function L15Short({ k }: L15ShortProps) {
  useBookFonts();
  const f = useCurrentFrame();
  const P = plan(SEQ[k]);
  const total = l15ShortFrames({ k });
  const endAt = P.cues.e02.from - 6;
  const body = k === "zero" ? <Zero cues={P.cues} /> : k === "stones" ? <Stones cues={P.cues} /> : <Trap cues={P.cues} />;
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      {f < endAt ? body : <EndShort at={endAt} />}
      <Sub list={P.list.filter((q) => q.id !== "e02")} size={42} dark={false} style={{ left: 60, right: 140, top: 1440 }} />
      <Sound list={P.list} music="music_short.wav" total={total} bed={0.2} duckTo={0.07} />
    </AbsoluteFill>
  );
}

export { Hand, HANDF, Pad };
