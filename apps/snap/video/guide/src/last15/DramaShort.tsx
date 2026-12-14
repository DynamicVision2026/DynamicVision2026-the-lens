import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Chip, Cover, G, HANDF, Hand, K, Night, SearchPill, Sfx, Sound, clamp, inn, plan, pop, s, useBookFonts, type Cue } from "./kit";

/**
 * Faceless drama Short (1080×1920): mother and child, the night the last 大問 was blank again.
 * Objects carry the scene (desk lamp, answer sheet, phone lesson); the two acted voices carry the story,
 * shown as chat-style bubbles (子 left / 母 right) so it also works with the sound off.
 */
const SEQ: [string, number][] = [
  ["q01", 1.0], ["q02", 0.7], ["q03", 0.5], ["q04", 0.5], ["q05", 0.9],
  ["q06", 1.6], ["q07", 0.4], ["q08", 1.8], ["q09", 0.6], ["q10", 1.0], ["e02", 0.5],
];
const P = plan(SEQ);
const c = P.cues;
export const DRAMA_FRAMES = P.end + s(3.5);
const WHO: Record<string, "mom" | "kid"> = { q01: "mom", q02: "kid", q03: "mom", q04: "kid", q05: "mom", q06: "kid", q07: "kid", q08: "kid", q09: "mom" };

function Lamp({ warm = 0 }: { warm?: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: -300, right: -300, top: -420, height: 1600, background: `radial-gradient(closest-side, rgba(255,${206 + warm * 20},${140 + warm * 60},${0.24 + warm * 0.18}), transparent)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 760, background: "linear-gradient(transparent, rgba(60,40,24,0.55))" }} />
    </>
  );
}

function Sheet({ done = -1, scale = 0.82 }: { done?: number; scale?: number }) {
  const f = useCurrentFrame();
  const rows = ["大問1", "大問2", "大問3", "大問4", "大問5", "大問6"];
  return (
    <div style={{ width: 860, background: "#fff", borderRadius: 10, padding: "30px 40px 36px", fontFamily: G, color: K.ink, boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `scale(${scale}) rotate(-2deg)`, transformOrigin: "50% 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `4px solid ${K.ink}`, paddingBottom: 10, fontSize: 38, fontWeight: 700 }}>
        <span>算数　過去問 解答用紙</span><span style={{ fontSize: 28, color: K.muted }}>50分</span>
      </div>
      {rows.map((n, i) => {
        const late = i >= 4;
        const filled = late && done >= 0 && f >= done + (i - 4) * 20;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 20, height: late ? 138 : 78, borderBottom: "2px solid #dfe4ea", position: "relative" }}>
            <div style={{ width: 120, fontSize: 30, fontWeight: 700 }}>{n}</div>
            {!late && <div style={{ flex: 1, fontFamily: HANDF, fontWeight: 600, fontSize: 32, color: "#3b4a5a" }}>答え</div>}
            {late && (
              <div style={{ flex: 1, height: 110, border: "3px dashed #c3cbd5", borderRadius: 10, position: "relative" }}>
                {done >= 0 && (
                  <>
                    <Hand text={i === 4 ? "(1) 時刻の表 → 1周20秒" : "(1) 平行線 → 3：5"} at={done + (i - 4) * 20} size={34} color={K.blue} style={{ left: 16, top: 12 }} />
                    <Hand text={i === 4 ? "(2) 13秒後は辺CD上" : "(2) 9：15：15：25"} at={done + 14 + (i - 4) * 20} size={34} color={K.ink} style={{ left: 16, top: 58 }} />
                  </>
                )}
              </div>
            )}
            {(!late || filled) && <div style={{ width: 64, height: 64, border: `6px solid ${K.red}`, borderRadius: "50%", opacity: late ? inn(f, done + 26 + (i - 4) * 20, 6) : 0.9 }} />}
          </div>
        );
      })}
    </div>
  );
}

function Bubbles() {
  const f = useCurrentFrame();
  const said = P.list.filter((q) => WHO[q.id] && f >= q.from - 2);
  const shown = said.slice(-3);
  return (
    <div style={{ position: "absolute", left: 50, right: 130, bottom: 380, display: "flex", flexDirection: "column", gap: 22 }}>
      {shown.map((q: Cue) => {
        const mom = WHO[q.id] === "mom";
        const p = pop(f, q.from - 2, 14);
        const old = q !== shown[shown.length - 1];
        return (
          <div key={q.id} style={{ display: "flex", flexDirection: mom ? "row-reverse" : "row", alignItems: "flex-end", gap: 16, opacity: old ? 0.55 : 1, transform: `translateY(${(1 - p) * 40}px)` }}>
            <div style={{ width: 76, height: 76, borderRadius: "50%", background: mom ? K.orange : K.blue, color: "#fff", display: "grid", placeItems: "center", fontFamily: G, fontWeight: 700, fontSize: 34, flex: "none" }}>{mom ? "母" : "子"}</div>
            <div style={{ maxWidth: 800, background: mom ? "#fff" : "#dcecf8", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 42, lineHeight: 1.4, padding: "18px 28px", borderRadius: 26, borderBottomRightRadius: mom ? 6 : 26, borderBottomLeftRadius: mom ? 26 : 6, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{q.text}</div>
          </div>
        );
      })}
    </div>
  );
}

function Stamp({ text, at, sub }: { text: string; at: number; sub?: string }) {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 60, top: 160, fontFamily: G, fontWeight: 700, color: "#fff", opacity: inn(f, at, 10) }}>
      <div style={{ fontSize: 64, letterSpacing: 2 }}>{text}</div>
      {sub && <div style={{ fontSize: 34, color: K.yellow, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

function PhoneLesson({ at }: { at: number }) {
  const f = useCurrentFrame();
  const t = Math.max(0, (f - at) / 30);
  const d = (t * 8) % 40;
  const px = d < 8 ? 0 : d < 20 ? d - 8 : d < 28 ? 12 : 12 - (d - 28);
  const py = d < 8 ? d : d < 20 ? 8 : d < 28 ? 8 - (d - 20) : 0;
  const rowsOn = Math.min(5, Math.floor(t / 1.1));
  return (
    <div style={{ width: 640, height: 400, borderRadius: 40, background: "#05090f", border: "12px solid #3a4b63", padding: 20, transform: `scale(${pop(f, at)}) rotate(1.5deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.6)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 16, background: K.cream, backgroundImage: `radial-gradient(${K.dot} 2.4px, transparent 2.4px)`, backgroundSize: "24px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 14, top: 12, fontFamily: G, fontWeight: 700, fontSize: 22, color: "#fff", background: K.orange, padding: "2px 14px", borderRadius: 14 }}>第1章　動く点</div>
        <svg width={260} height={200} style={{ position: "absolute", left: 30, top: 70 }}>
          <rect x={10} y={10} width={216} height={144} fill="#fff" stroke={K.ink} strokeWidth={4} />
          <circle cx={10 + px * 18} cy={10 + py * 18} r={10} fill={K.red} />
        </svg>
        {["A 0秒", "B 4秒", "C 10秒", "D 14秒", "A 20秒"].slice(0, rowsOn).map((r, i) => (
          <div key={i} style={{ position: "absolute", left: 330, top: 60 + i * 50, fontFamily: HANDF, fontWeight: 600, fontSize: 34, color: i === 4 ? K.orange : K.ink }}>{r}</div>
        ))}
      </div>
    </div>
  );
}

export function DramaShort() {
  useBookFonts();
  const f = useCurrentFrame();
  const night = f < c.q05.end + s(0.6);
  const lesson = !night && f < c.q08.from - s(1.2);
  const after = f >= c.q08.from - s(1.2) && f < c.q10.from - 4;
  const end = f >= c.q10.from - 4;
  const cut = (at: number) => interpolate(f, [at - 8, at, at + 8], [0, 1, 0], clamp);
  const flash = Math.max(cut(c.q05.end + s(0.6)), cut(c.q08.from - s(1.2)), cut(c.q10.from - 4));
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {night && (
        <Night>
          <Lamp />
          <Stamp text="23:12" sub="入試まで あと32日" at={0} />
          <div style={{ position: "absolute", left: 110, top: 330, opacity: inn(f, 6, 16) }}><Sheet /></div>
          <Bubbles />
        </Night>
      )}
      {lesson && (
        <Night>
          <Lamp warm={0.3} />
          <Stamp text="翌日 19:30" sub="今日は、1問だけ。" at={c.q05.end + s(0.6)} />
          <div style={{ position: "absolute", left: 640, top: 360, transform: "rotate(6deg)", opacity: 0.95 }}><Cover w={330} /></div>
          <div style={{ position: "absolute", left: 60, top: 420 }}><PhoneLesson at={c.q05.end + s(0.9)} /></div>
          <Bubbles />
        </Night>
      )}
      {after && (
        <Night>
          <Lamp warm={1} />
          <Stamp text="12日後" sub="過去問、もう一度" at={c.q08.from - s(1.2)} />
          <div style={{ position: "absolute", left: 110, top: 330 }}><Sheet done={c.q08.from - s(1.0)} /></div>
          <Bubbles />
        </Night>
      )}
      {end && (
        <Night>
          <div style={{ position: "absolute", left: 60, right: 60, top: 190, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 64, lineHeight: 1.35, color: "#fff", opacity: inn(f, c.q10.from, 10) }}>
            白紙の夜を、<br /><span style={{ color: K.yellow }}>最後の夜に。</span>
          </div>
          <div style={{ position: "absolute", left: 230, top: 430, transform: `scale(${0.92 + 0.08 * pop(f, c.q10.from + 6)})` }}><Cover w={620} /></div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 1340, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <div style={{ opacity: inn(f, c.e02.from + s(1.2), 8), transform: `scale(${0.9 + 0.1 * pop(f, c.e02.from + s(1.2))})` }}>
              <Chip style={{ fontSize: 58, padding: "14px 46px" }}>Amazonで発売中</Chip>
            </div>
            <div style={{ opacity: inn(f, c.e02.from + s(2.2), 8) }}><SearchPill q="最後の15分 最初の一手" /></div>
          </div>
        </Night>
      )}
      <AbsoluteFill style={{ background: "#000", opacity: flash, pointerEvents: "none" }} />
      <Sfx at={4} src="tick" volume={0.35} />
      <Sfx at={c.q06.from} src="pop" volume={0.4} />
      <Sfx at={c.q08.from} src="chime" volume={0.4} />
      <Sound list={P.list} music="music_drama.wav" total={DRAMA_FRAMES} bed={0.14} duckTo={0.06} />
    </AbsoluteFill>
  );
}
