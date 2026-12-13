import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BookClock, Chip, Cover, Cream, G, HANDF, Hand, K, Night, Pad, SearchPill, Sfx, Sound, Sub, clamp, inn, plan, pop, s, useBookFonts, win } from "./kit";

/**
 * YouTube ad / channel intro for 『中学受験算数 最後の15分、最初の一手。』 (1920×1080, ~95 s).
 * Hook (the last 15 minutes) → one real Chapter 1 problem solved by its first move → what the book is → Amazon.
 */
const P = plan([
  ["a01", 0.5], ["a02", 0.3], ["a03", 0.4], ["a04", 0.7], ["a05", 0.3], ["a06", 0.5], ["a07", 0.3], ["a08", 0.4],
  ["a09", 0.6], ["a10", 0.7], ["a11", 0.3], ["a12", 0.4], ["a13", 0.4], ["a14", 0.7],
]);
const c = P.cues;
const END_HOLD = s(4.5);
export const AD_FRAMES = P.end + END_HOLD;

// ------------------------------------------------------------ the rectangle and point P (Chapter 1, 例題1)
// A top-left, B bottom-left, C bottom-right, D top-right; AB = 8 cm, BC = 12 cm; P runs A→B→C→D→A at 2 cm/s.
const U = 38; // px per cm
function posAt(t: number) {
  const d = (2 * t) % 40;
  if (d < 8) return { x: 0, y: d };
  if (d < 20) return { x: d - 8, y: 8 };
  if (d < 28) return { x: 12, y: 8 - (d - 20) };
  return { x: 12 - (d - 28), y: 0 };
}
function Rect({ t, trail = 0, labels = 0, corners = [] as number[], pOn = true, cd = 0, pGlow = 0 }: { t: number; trail?: number; labels?: number; corners?: number[]; pOn?: boolean; cd?: number; pGlow?: number }) {
  const ox = 70, oy = 70, W = 12 * U, H = 8 * U;
  const p = posAt(t);
  const trails = Array.from({ length: Math.floor(trail) }, (_, i) => {
    const q = posAt(t - i * 0.12);
    return <circle key={i} cx={ox + q.x * U} cy={oy + q.y * U} r={13} fill={K.red} opacity={0.5 * (1 - i / trail)} />;
  });
  const cn: [string, number, number, number, number, string][] = [
    ["A", 0, 0, -34, -22, "0秒"], ["B", 0, 8, -34, 46, "4秒"], ["C", 12, 8, 22, 46, "10秒"], ["D", 12, 0, 22, -22, "14秒"],
  ];
  return (
    <svg width={W + 200} height={H + 170} style={{ overflow: "visible" }}>
      <rect x={ox} y={oy} width={W} height={H} fill="#fff" stroke={K.ink} strokeWidth={6} />
      {cd > 0 && <line x1={ox + W} y1={oy + H} x2={ox + W} y2={oy + H - H * cd} stroke={K.yellow} strokeWidth={20} strokeLinecap="round" opacity={0.85} />}
      <text x={ox + W / 2} y={oy + H + 56} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={34} fill={K.muted}>12 cm</text>
      <text x={ox - 58} y={oy + H / 2 + 12} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={34} fill={K.muted}>8 cm</text>
      {cn.map(([n, x, y, dx, dy, tt], i) => (
        <g key={n}>
          <text x={ox + x * U + dx} y={oy + y * U + dy} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={42} fill={K.ink}>{n}</text>
          {labels > i && (
            <g opacity={Math.min(1, labels - i)}>
              <rect x={ox + x * U + (x ? 62 : -200)} y={oy + y * U - 26} width={120} height={52} rx={26} fill={corners.includes(i) ? K.orange : K.blue} />
              <text x={ox + x * U + (x ? 122 : -140)} y={oy + y * U + 12} textAnchor="middle" fontFamily={G} fontWeight={700} fontSize={32} fill="#fff">{tt}</text>
            </g>
          )}
        </g>
      ))}
      {trails}
      {pOn && (
        <g>
          {pGlow > 0 && <circle cx={ox + p.x * U} cy={oy + p.y * U} r={34 * pGlow} fill={K.yellow} opacity={0.55} />}
          <circle cx={ox + p.x * U} cy={oy + p.y * U} r={17} fill={K.red} stroke="#fff" strokeWidth={5} />
          <text x={ox + p.x * U + 30} y={oy + p.y * U - 20} fontFamily={G} fontWeight={700} fontSize={38} fill={K.red}>P</text>
        </g>
      )}
    </svg>
  );
}

// ------------------------------------------------------------ scenes
function Hook() {
  const f = useCurrentFrame();
  const wedge = interpolate(f, [c.a01.from, c.a02.from + 20], [0, 1], { ...clamp });
  const shake = f > c.a02.from + s(2.3) && f < c.a02.end ? Math.sin(f * 1.3) * 3 : 0;
  return (
    <Night>
      <div style={{ position: "absolute", right: 120, top: 120, transform: `scale(${0.9 + 0.1 * inn(f, 0, 20)})`, opacity: inn(f, 0, 12) }}>
        <BookClock size={720} wedge={wedge} hand={1} />
        <div style={{ position: "absolute", left: 160, top: 220, fontFamily: G, fontWeight: 700, fontSize: 52, color: "#fff", opacity: inn(f, c.a02.from, 10) }}>残り15分</div>
      </div>
      <div style={{ position: "absolute", left: 130, top: 250, width: 980, fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ fontSize: 70, lineHeight: 1.35, opacity: win(f, c.a01.from, c.a02.from + 4) }}>入試の後半。<br />最後の、2つの大問。</div>
      </div>
      <div style={{ position: "absolute", left: 130, top: 470, fontFamily: G, fontWeight: 700, opacity: win(f, c.a02.from, c.a03.from), transform: `translateX(${shake}px)` }}>
        <div style={{ fontSize: 150, color: K.yellow, lineHeight: 1.1, transform: `scale(${pop(f, c.a02.from)})`, transformOrigin: "0 50%" }}>残り15分。</div>
        <div style={{ fontSize: 66, color: "#fff", marginTop: 20, opacity: inn(f, c.a02.from + s(1.9), 8) }}>でも、手が止まる。</div>
      </div>
      <div style={{ position: "absolute", left: 130, top: 330, width: 1000, fontFamily: G, fontWeight: 700, color: "#fff", opacity: win(f, c.a03.from, c.a04.from - 4) }}>
        <div style={{ fontSize: 64, lineHeight: 1.5 }}>合否の差がつくのは、</div>
        <div style={{ fontSize: 112, lineHeight: 1.3 }}>
          まさに<span style={{ background: `linear-gradient(transparent 62%, ${K.orange} 62%)`, padding: "0 6px" }}>この15分</span>。
        </div>
      </div>
      <Sfx at={c.a02.from} src="tick" volume={0.5} />
      <Sfx at={c.a02.from + 15} src="tick" volume={0.5} />
      <Sfx at={c.a03.from} src="hit" volume={0.35} />
    </Night>
  );
}

function Problem() {
  const f = useCurrentFrame();
  const a = c.a04.from, b = c.a05.from;
  // calm: one lap every 6 s during a04; panic: races to 53 s during a05
  const t = f < b ? ((f - a) / 30) * 2.2 : interpolate(f, [b, b + s(3)], [((b - a) / 30) * 2.2, 53], clamp);
  const panic = f >= b;
  const shown = Math.floor(Math.max(0, t));
  return (
    <Cream>
      <div style={{ position: "absolute", left: 90, top: 80, width: 900, background: "#fff", borderRadius: 18, boxShadow: "0 24px 60px rgba(27,39,51,0.14)", padding: "40px 48px", fontFamily: G, color: K.ink, opacity: inn(f, a, 12) }}>
        <Chip bg={K.ink} style={{ fontSize: 30 }}>第1章　動く点と面積の変化</Chip>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.65, marginTop: 28 }}>
          長方形ABCDのまわりを、点Pが<span style={{ color: K.red }}>秒速2cm</span>で回り続けます。
        </div>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.5, marginTop: 18, opacity: inn(f, a + s(6.5), 10) }}>
          <span style={{ color: K.orange }}>53秒後</span>、点Pはどこ？
        </div>
      </div>
      <div style={{ position: "absolute", left: 1080, top: 150 }}>
        <Rect t={Math.max(0, t)} trail={panic ? 10 : 0} />
        <div style={{ position: "absolute", left: 120, top: 470, fontFamily: G, fontWeight: 700, fontSize: 54, color: panic ? K.red : K.ink }}>経過 {shown} 秒</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 560, fontFamily: G, fontWeight: 700, opacity: inn(f, b, 8) }}>
        <div style={{ fontSize: 56, color: K.ink }}>53秒分、図で追いかける？</div>
        <div style={{ display: "inline-block", marginTop: 60, border: `9px solid ${K.red}`, color: K.red, borderRadius: 16, padding: "4px 30px", fontSize: 84, transform: `rotate(-5deg) scale(${pop(f, b + s(2.6), 9)})`, transformOrigin: "0 50%", background: "rgba(255,255,255,0.8)" }}>時間が足りない</div>
      </div>
      <Sfx at={b + s(2.6)} src="hit" volume={0.3} />
    </Cream>
  );
}

function FirstMove() {
  const f = useCurrentFrame();
  const a6 = c.a06.from, a7 = c.a07.from, a8 = c.a08.from;
  const rowAt = [a7 + s(0.0), a7 + s(1.3), a7 + s(2.6), a7 + s(4.0), a7 + s(5.4)];
  const labels = rowAt.filter((r) => f >= r).length + interpolate(f, [a7, a7 + 10], [0, 0], clamp);
  const placed = f >= a8 + s(3.8);
  const rows = [["A", "0秒"], ["B", "4秒"], ["C", "10秒"], ["D", "14秒"], ["A", "20秒"]];
  return (
    <Cream>
      <div style={{ position: "absolute", left: 90, top: 70, opacity: inn(f, a6, 10) }}>
        <Chip style={{ fontSize: 40, padding: "12px 34px" }}>最初の一手</Chip>
        <div style={{ fontFamily: G, fontWeight: 700, fontSize: 62, color: K.ink, marginTop: 22, transform: `scale(${0.94 + 0.06 * pop(f, a6)})`, transformOrigin: "0 50%" }}>角に着く「時刻の表」をつくる</div>
      </div>
      <div style={{ position: "absolute", left: 200, top: 300 }}>
        <Rect t={placed ? 53 : 0} pOn={placed} labels={Math.min(4, labels)} corners={f >= a8 + s(2.4) ? [2, 3] : []} cd={placed ? 0.75 : 0} pGlow={placed ? pop(f, a8 + s(3.8)) : 0} />
        {placed && <div style={{ position: "absolute", left: 600, top: 260, fontFamily: G, fontWeight: 700, fontSize: 36, color: K.orange, opacity: inn(f, a8 + s(4.4), 8), whiteSpace: "nowrap" }}>辺CDの上！</div>}
      </div>
      <Pad style={{ left: 1060, top: 250, width: 770, height: 640, opacity: inn(f, a6 + 8, 10) }}>
        {rows.map(([n, t], i) => (
          <Hand key={i} text={`${n}  →  ${t}`} at={rowAt[i]} size={50} color={i === 4 ? K.orange : K.ink} style={{ left: 60 + i * 0, top: 50 + i * 74 }} />
        ))}
        {f >= a7 + s(6.6) && (
          <div style={{ position: "absolute", left: 380, top: 108, transform: `scale(${pop(f, a7 + s(6.6))})`, transformOrigin: "0 50%" }}>
            <div style={{ border: `5px solid ${K.orange}`, borderRadius: 60, padding: "6px 26px", fontFamily: HANDF, fontWeight: 600, fontSize: 52, color: K.orange, whiteSpace: "nowrap" }}>1周＝20秒</div>
          </div>
        )}
        <Hand text="53 ＝ 20×2 ＋ 13" at={a8 + s(0.2)} size={54} color={K.blue} style={{ left: 60, top: 430 }} />
        <Hand text="13秒 → CとDの間" at={a8 + s(2.6)} size={48} color={K.orange} style={{ left: 60, top: 520 }} />
      </Pad>
      {rowAt.map((r, i) => <Sfx key={i} at={r} src="tap" volume={0.45} />)}
      <Sfx at={a7 + s(6.6)} src="pop" volume={0.45} />
      <Sfx at={a8 + s(3.8)} src="chime" volume={0.4} />
    </Cream>
  );
}

function Ladder() {
  const f = useCurrentFrame();
  const a = c.a09.from;
  const steps = [["(1)", "固める", "まず1行目を決める"], ["(2)", "乗る", "(1)の答えを道具にする"], ["(3)", "進む", "同じ道具で最後まで"]];
  return (
    <Night>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 60, color: "#fff", opacity: inn(f, a, 10) }}>
        大問は、<span style={{ color: K.yellow }}>3段のはしご</span>。
      </div>
      {steps.map(([n, v, d], i) => {
        const at = a + s(0.6 + i * 1.3);
        const p = pop(f, at);
        return (
          <div key={i} style={{ position: "absolute", left: 260 + i * 470, top: 700 - i * 170, width: 420, transform: `translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.4) }}>
            <div style={{ background: i === 2 ? K.orange : "#fff", color: i === 2 ? "#fff" : K.ink, borderRadius: 20, padding: "22px 30px", fontFamily: G, fontWeight: 700, boxShadow: "0 24px 50px rgba(0,0,0,0.35)" }}>
              <div style={{ fontSize: 58 }}>{n} {v}</div>
              <div style={{ fontSize: 30, marginTop: 8, opacity: 0.85 }}>{d}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 870, textAlign: "center", fontFamily: HANDF, fontWeight: 600, fontSize: 46, color: K.yellow, opacity: inn(f, a + s(4.4), 12) }}>1段目の答えが、次の段の道具になる</div>
      {[0, 1, 2].map((i) => <Sfx key={i} at={a + s(0.6 + i * 1.3)} src="pop" volume={0.35} />)}
    </Night>
  );
}

const CHAPTERS = ["動く点と面積の変化", "平面図形の比と面積", "規則性", "整数", "場合の数", "新しいルール", "速さ", "特殊算", "割合と比", "立体", "水そう", "立体の切断と体積"];
function Book() {
  const f = useCurrentFrame();
  const a10 = c.a10.from, a11 = c.a11.from, a12 = c.a12.from, a13 = c.a13.from;
  const slide = pop(f, a10, 16);
  return (
    <Night>
      <div style={{ position: "absolute", left: 120, top: 70, transform: `translateX(${(1 - slide) * -700}px) rotate(${(1 - slide) * -8}deg)` }}>
        <Cover w={580} />
      </div>
      <div style={{ position: "absolute", left: 870, top: 110, width: 960, fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ opacity: win(f, a10 + 6, a11 + 4) }}>
          <div style={{ fontSize: 40, color: K.yellow }}>この本は</div>
          <div style={{ fontSize: 76, lineHeight: 1.35, marginTop: 14 }}>はしごのかけ方を、<br /><span style={{ color: K.yellow }}>12のテーマ</span>で<br />練習する一冊。</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 870, top: 100, width: 960, opacity: win(f, a11, a12 + 4) }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {CHAPTERS.map((t, i) => {
            const on = f >= a11 + s(0.4) + i * 14;
            return (
              <div key={i} style={{ background: on ? "#fff" : "rgba(255,255,255,0.08)", color: on ? K.ink : "rgba(255,255,255,0.4)", borderRadius: 14, padding: "14px 18px", fontFamily: G, fontWeight: 700, transform: `scale(${on ? 0.92 + 0.08 * pop(f, a11 + s(0.4) + i * 14) : 0.92})` }}>
                <div style={{ fontSize: 22, color: on ? K.orange : undefined }}>第{i + 1}章</div>
                <div style={{ fontSize: 31, lineHeight: 1.25, marginTop: 4, whiteSpace: "nowrap" }}>{t}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 40, fontFamily: G, fontWeight: 700, fontSize: 58, color: "#fff", opacity: inn(f, a11 + s(8.5), 10) }}>
          12章 × 4題 ＝ <span style={{ color: K.yellow }}>48題</span>・144小問
        </div>
      </div>
      <div style={{ position: "absolute", left: 870, top: 150, width: 960, fontFamily: G, fontWeight: 700, color: "#fff", opacity: win(f, a12, a13 + 4) }}>
        <div style={{ fontSize: 64 }}>どの問題にも<span style={{ color: K.yellow }}>偏差値の目安</span></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 44 }}>
          {[["偏差値 50〜55", "#3d8bd0"], ["偏差値 55〜60", "#2f9e6a"], ["偏差値 60〜65", K.orange], ["本番チャレンジ", "#b8324a"]].map(([t, col], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, transform: `translateX(${(1 - pop(f, a12 + s(0.8) + i * 10)) * 80}px)`, opacity: inn(f, a12 + s(0.8) + i * 10, 8) }}>
              <div style={{ background: col, borderRadius: 14, padding: "12px 30px", fontSize: 46, minWidth: 380, textAlign: "center" }}>{t}</div>
              <div style={{ fontSize: 34, color: "rgba(255,255,255,0.75)" }}>{["まずここから", "合格ラインへ", "難関校レベル", "入試本番の大問"][i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 870, top: 120, width: 960, fontFamily: G, fontWeight: 700, color: "#fff", opacity: win(f, a13, c.a14.from) }}>
        <div style={{ fontSize: 44, color: K.yellow }}>全12章</div>
        <div style={{ fontSize: 90, lineHeight: 1.2, marginTop: 6 }}>動画の授業つき</div>
        <div style={{ display: "flex", alignItems: "center", gap: 50, marginTop: 50 }}>
          <QR at={a13 + s(1.2)} />
          <div style={{ fontSize: 80, color: K.yellow, opacity: inn(f, a13 + s(2.4), 8) }}>→</div>
          <Phone at={a13 + s(2.8)} />
        </div>
        <div style={{ fontSize: 36, marginTop: 34, color: "rgba(255,255,255,0.8)", opacity: inn(f, a13 + s(3.4), 10) }}>本のQRコードから、スマホで見られます</div>
      </div>
      <Sfx at={a10} src="whoosh" volume={0.35} />
    </Night>
  );
}
function QR({ at }: { at: number }) {
  const f = useCurrentFrame();
  const p = pop(f, at);
  const cells = Array.from({ length: 81 }, (_, i) => ((i * 37 + (i % 7) * 11) % 5 < 2 ? 1 : 0));
  const finder = (x: number, y: number) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width={70} height={70} fill="#000" />
      <rect x={x + 10} y={y + 10} width={50} height={50} fill="#fff" />
      <rect x={x + 22} y={y + 22} width={26} height={26} fill="#000" />
    </g>
  );
  return (
    <svg width={230} height={230} viewBox="0 0 230 230" style={{ transform: `scale(${p})`, background: "#fff", borderRadius: 16 }}>
      {cells.map((v, i) => v ? <rect key={i} x={20 + (i % 9) * 21} y={20 + Math.floor(i / 9) * 21} width={20} height={20} fill="#000" /> : null)}
      {finder(15, 15)}
      {finder(145, 15)}
      {finder(15, 145)}
    </svg>
  );
}
function Phone({ at }: { at: number }) {
  const f = useCurrentFrame();
  const p = pop(f, at);
  return (
    <div style={{ width: 200, height: 360, borderRadius: 34, background: "#05090f", border: "8px solid #3a4b63", transform: `scale(${p})`, display: "grid", placeItems: "center", position: "relative" }}>
      <div style={{ width: 160, height: 92, background: K.night2, borderRadius: 10, display: "grid", placeItems: "center", border: `2px solid ${K.line}` }}>
        <svg width={52} height={52} viewBox="0 0 52 52"><circle cx="26" cy="26" r="25" fill={K.orange} /><path d="M20 15 L38 26 L20 37 Z" fill="#fff" /></svg>
      </div>
      <div style={{ position: "absolute", bottom: 54, fontSize: 22, color: "#fff", fontFamily: G, fontWeight: 700 }}>第1章</div>
    </div>
  );
}

function End() {
  const f = useCurrentFrame();
  const a = c.a14.from;
  return (
    <Night>
      <div style={{ position: "absolute", left: 170, top: 80, transform: `scale(${0.96 + 0.04 * pop(f, a)})` }}>
        <Cover w={640} />
      </div>
      <div style={{ position: "absolute", left: 960, top: 170, width: 880, fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ fontSize: 44, color: K.yellow, opacity: inn(f, a, 10) }}>中学受験算数</div>
        <div style={{ fontSize: 96, lineHeight: 1.22, marginTop: 8, opacity: inn(f, a + 4, 10) }}>最後の15分、<br /><span style={{ color: K.yellow }}>最初の一手。</span></div>
        <div style={{ fontSize: 34, marginTop: 22, color: "rgba(255,255,255,0.85)", opacity: inn(f, a + 12, 10) }}>小5・小6　偏差値50〜65　全12章 動画解説つき</div>
        <div style={{ marginTop: 52, opacity: inn(f, a + s(2.6), 10), transform: `scale(${0.9 + 0.1 * pop(f, a + s(2.6))})`, transformOrigin: "0 50%" }}>
          <Chip style={{ fontSize: 58, padding: "16px 46px" }}>Amazonで発売中</Chip>
        </div>
        <div style={{ marginTop: 40, opacity: inn(f, a + s(3.6), 10) }}>
          <SearchPill q="最後の15分 最初の一手" scale={1.05} style={{ display: "inline-flex" }} />
        </div>
      </div>
      <Sfx at={a + s(2.6)} src="chime" volume={0.4} />
    </Night>
  );
}

export function Ad() {
  useBookFonts();
  const f = useCurrentFrame();
  const scene = f < c.a04.from - 4 ? <Hook /> : f < c.a06.from - 4 ? <Problem /> : f < c.a09.from - 4 ? <FirstMove /> : f < c.a10.from - 4 ? <Ladder /> : f < c.a14.from - 2 ? <Book /> : <End />;
  const cream = f >= c.a04.from - 4 && f < c.a09.from - 4;
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {scene}
      <Sub list={P.list.filter((q) => q.id !== "a14")} size={40} dark={!cream} style={{ left: 120, right: 120, bottom: 34 }} />
      <Sound list={P.list} music="music_ad.wav" total={AD_FRAMES} bed={0.2} duckTo={0.075} />
    </AbsoluteFill>
  );
}
