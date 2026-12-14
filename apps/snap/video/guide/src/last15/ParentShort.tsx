import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Chip, Cover, G, HANDF, Hand, K, Night, SearchPill, Sfx, Sound, Sub, clamp, inn, plan, pop, s, useBookFonts, win } from "./kit";

/**
 * Parent-targeted Short (1080×1920) for the 直前期 (about one month before the exams):
 * the 過去問 answer sheet with the last two 大問 blank again → it's the first move, not knowledge →
 * 12 chapters, 1 a day = 12 days → video lessons the child watches alone → fewer blank 大問 → Amazon.
 */
const SEQ: [string, number][] = [["p01", 0.4], ["p02", 0.4], ["p03", 0.4], ["p04", 0.4], ["p05", 0.3], ["p06", 0.3], ["p07", 0.4], ["e02", 0.8]];
const END_HOLD = s(3.5);
const P = plan(SEQ);
const c = P.cues;
export const PARENT_FRAMES = P.end + END_HOLD;

const ROWS = [["大問1", "計算", "○"], ["大問2", "小問集合", "○"], ["大問3", "割合", "○"], ["大問4", "図形", "○"], ["大問5", "", ""], ["大問6", "", ""]];
function Sheet({ fixed = 0, blankStamp = -1 }: { fixed?: number; blankStamp?: number }) {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 860, background: "#fff", borderRadius: 10, boxShadow: "0 40px 90px rgba(0,0,0,0.55)", padding: "34px 40px 40px", fontFamily: G, color: K.ink }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `4px solid ${K.ink}`, paddingBottom: 12 }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>算数　過去問 解答用紙</div>
        <div style={{ fontSize: 28, color: K.muted }}>50分</div>
      </div>
      {ROWS.map(([n, t, m], i) => {
        const blank = i >= 4;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 20, height: blank ? 150 : 86, borderBottom: "2px solid #dfe4ea", position: "relative" }}>
            <div style={{ width: 130, fontSize: 32, fontWeight: 700 }}>{n}</div>
            {!blank && <div style={{ flex: 1, fontFamily: HANDF, fontWeight: 600, fontSize: 36, color: "#3b4a5a" }}>{t}の答え</div>}
            {!blank && <div style={{ width: 70, height: 70, border: `6px solid ${K.red}`, borderRadius: "50%", opacity: 0.9 }} />}
            {blank && (
              <div style={{ flex: 1, height: 118, border: "3px dashed #c3cbd5", borderRadius: 10, position: "relative" }}>
                {fixed > 0 && (
                  <>
                    <Hand text={i === 4 ? "(1) 角に着く時刻の表" : "(1) 平行線 → 砂時計"} at={fixed + (i - 4) * 18} size={36} color={K.blue} style={{ left: 18, top: 14 }} />
                    <Hand text={i === 4 ? "→ 1周20秒" : "→ 3：5"} at={fixed + 30 + (i - 4) * 18} size={36} color={K.orange} style={{ left: 18, top: 62 }} />
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
      {blankStamp >= 0 && f >= blankStamp && (
        <div style={{ position: "absolute", right: 70, top: 470, border: `9px solid ${K.red}`, color: K.red, borderRadius: 14, padding: "0 26px", fontSize: 96, fontWeight: 700, transform: `rotate(-9deg) scale(${interpolate(f, [blankStamp, blankStamp + 6], [2, 1], clamp)})`, background: "rgba(255,255,255,0.75)" }}>白紙</div>
      )}
    </div>
  );
}

function Calendar({ at, ticks }: { at: number; ticks: number }) {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, width: 880 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const on = f >= at + i * ticks;
        return (
          <div key={i} style={{ height: 150, borderRadius: 18, background: on ? "#fff" : "rgba(255,255,255,0.08)", color: on ? K.ink : "rgba(255,255,255,0.35)", fontFamily: G, fontWeight: 700, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", transform: `scale(${on ? 0.9 + 0.1 * pop(f, at + i * ticks, 10) : 0.92})` }}>
            <div style={{ fontSize: 26, color: on ? K.muted : undefined }}>{i + 1}日目</div>
            <div style={{ fontSize: 34 }}>第{i + 1}章</div>
            {on && <div style={{ position: "absolute", right: 10, top: 6, fontSize: 40, color: K.green }}>✓</div>}
          </div>
        );
      })}
    </div>
  );
}

const Big = ({ children, top, o, size = 64, color = "#fff" }: { children: ReactNode; top: number; o: number; size?: number; color?: string }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: size, lineHeight: 1.35, color, opacity: o }}>{children}</div>
);

function Body() {
  const f = useCurrentFrame();
  const lamp = (
    <div style={{ position: "absolute", left: -200, right: -200, top: -300, height: 1500, background: "radial-gradient(closest-side, rgba(255,214,150,0.22), transparent)", pointerEvents: "none" }} />
  );
  const sheetOn = f < c.p03.end + 6 || f >= c.p07.from;
  const daysLeft = Math.round(interpolate(f, [c.p02.from, c.p02.from + s(1.2)], [45, 30], clamp));
  return (
    <Night>
      {lamp}
      {/* headline */}
      <Big top={170} o={win(f, 0, c.p02.from)} size={62}>過去問、最後の大問が<br /><span style={{ color: K.yellow }}>また白紙…</span></Big>
      <Big top={170} o={win(f, c.p02.from, c.p03.from)} size={62}>入試まで あと<span style={{ color: K.orange, fontSize: 110 }}> {daysLeft} </span>日</Big>
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, textAlign: "center", opacity: win(f, c.p03.from, c.p04.from) }}>
        <div style={{ fontFamily: G, fontWeight: 700, fontSize: 50, color: "rgba(255,255,255,0.6)", textDecoration: f >= c.p03.from + s(2.4) ? `line-through 6px ${K.red}` : "none" }}>原因は、知識不足？</div>
        <div style={{ marginTop: 22, opacity: inn(f, c.p03.from + s(3.2), 8), transform: `scale(${pop(f, c.p03.from + s(3.2))})` }}>
          <Chip style={{ fontSize: 40, padding: "10px 30px" }}>最初の一手</Chip>
          <div style={{ fontFamily: G, fontWeight: 700, fontSize: 60, color: "#fff", marginTop: 14 }}>が、決まっていないだけ</div>
        </div>
      </div>
      <Big top={170} o={win(f, c.p07.from, c.e02.from)} size={60}>白紙の大問を、<br /><span style={{ color: K.yellow }}>1問でも減らす。</span></Big>

      {sheetOn && (
        <div style={{ position: "absolute", left: 110, top: 470, transform: `translateY(${(1 - inn(f, 0, 14)) * 80}px) rotate(-1.5deg)`, opacity: f >= c.p07.from ? inn(f, c.p07.from, 10) : win(f, 0, c.p03.end + 6, 10) }}>
          <Sheet blankStamp={f < c.p07.from ? c.p01.from + s(2.6) : -1} fixed={f >= c.p07.from ? c.p07.from + 10 : 0} />
        </div>
      )}
      {f >= c.p02.from && f < c.p03.from && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1260, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 52, color: "#fff", opacity: inn(f, c.p02.from + s(2), 8) }}>
          <span style={{ background: "rgba(8,14,22,0.85)", padding: "8px 26px", borderRadius: 14 }}>新しい単元を覚える時間は、ない</span>
        </div>
      )}

      {/* p04: 12 themes */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, opacity: win(f, c.p04.from, c.p05.from + 2) }}>
        <div style={{ textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 58, color: "#fff" }}>後半の大問を<span style={{ color: K.yellow }}>12のテーマ</span>に</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginTop: 40 }}>
          {["動く点と面積の変化", "平面図形の比と面積", "規則性", "整数", "場合の数", "新しいルール", "速さ", "特殊算", "割合と比", "立体", "水そう", "立体の切断と体積"].map((t, i) => {
            const on = f >= c.p04.from + s(0.8) + i * 7;
            return (
              <div key={i} style={{ background: on ? "#fff" : "rgba(255,255,255,0.08)", color: on ? K.ink : "transparent", borderRadius: 14, padding: "14px 22px", fontFamily: G, fontWeight: 700, fontSize: 34, whiteSpace: "nowrap", transform: `scale(${on ? 0.94 + 0.06 * pop(f, c.p04.from + s(0.8) + i * 7) : 0.94})` }}>
                <span style={{ color: on ? K.orange : "transparent", fontSize: 28, marginRight: 12 }}>第{i + 1}章</span>{t}
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: 34, opacity: inn(f, c.p04.from + s(4.4), 8) }}>
          <Chip style={{ fontSize: 44, padding: "10px 34px" }}>それぞれの「最初の一手」を練習</Chip>
        </div>
      </div>

      {/* p05: 12 days */}
      <div style={{ position: "absolute", left: 100, right: 60, top: 170, opacity: win(f, c.p05.from, c.p06.from + 2) }}>
        <div style={{ textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 60, color: "#fff", marginLeft: -40 }}>1日1章 → <span style={{ color: K.yellow }}>12日</span>でひと回り</div>
        <div style={{ marginTop: 50 }}>
          <Calendar at={c.p05.from + s(0.6)} ticks={8} />
        </div>
        <div style={{ textAlign: "center", marginTop: 50, marginLeft: -40, opacity: inn(f, c.p05.from + s(3.4), 8), transform: `scale(${pop(f, c.p05.from + s(3.4))})` }}>
          <Chip bg={K.green} style={{ fontSize: 56, padding: "12px 44px" }}>本番に間に合う</Chip>
        </div>
      </div>

      {/* p06: video lessons */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, opacity: win(f, c.p06.from, c.p07.from + 2), textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ fontSize: 44, color: K.yellow }}>全12章</div>
        <div style={{ fontSize: 86, marginTop: 6 }}>動画の授業つき</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 70 }}>
          <div style={{ width: 380, height: 700, borderRadius: 54, background: "#05090f", border: "12px solid #3a4b63", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, transform: `scale(${pop(f, c.p06.from + 6)})` }}>
            <div style={{ width: 320, height: 190, background: K.cream, borderRadius: 14, display: "grid", placeItems: "center", backgroundImage: `radial-gradient(${K.dot} 2.4px, transparent 2.4px)`, backgroundSize: "24px 24px" }}>
              <svg width={90} height={90} viewBox="0 0 52 52"><circle cx="26" cy="26" r="25" fill={K.orange} /><path d="M20 15 L38 26 L20 37 Z" fill="#fff" /></svg>
            </div>
            <div style={{ fontSize: 34 }}>第1章　動く点</div>
            <div style={{ width: 300, height: 10, borderRadius: 5, background: "#2c3e56" }}><div style={{ width: `${interpolate(f, [c.p06.from, c.p06.end], [5, 70], clamp)}%`, height: 10, borderRadius: 5, background: K.orange }} /></div>
          </div>
        </div>
        <div style={{ fontSize: 50, marginTop: 50, opacity: inn(f, c.p06.from + s(2.6), 8) }}>お子さん<span style={{ color: K.yellow }}>ひとりで</span>見て進められる</div>
      </div>

      <Sfx at={c.p01.from + s(2.6)} src="hit" volume={0.32} />
      <Sfx at={c.p02.from} src="tick" volume={0.45} />
      <Sfx at={c.p03.from + s(3.2)} src="pop" volume={0.45} />
      {Array.from({ length: 12 }, (_, i) => <Sfx key={i} at={c.p05.from + s(0.6) + i * 8} src="tap" volume={0.3} />)}
      <Sfx at={c.p05.from + s(3.4)} src="chime" volume={0.4} />
    </Night>
  );
}

function End({ at }: { at: number }) {
  const f = useCurrentFrame();
  return (
    <Night>
      <div style={{ position: "absolute", left: 60, right: 60, top: 190, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff", fontSize: 56, lineHeight: 1.35, opacity: inn(f, at, 10) }}>
        直前期の、<span style={{ color: K.yellow }}>最後の一冊</span>に。
      </div>
      <div style={{ position: "absolute", left: 230, top: 340, transform: `scale(${0.92 + 0.08 * pop(f, at + 4)})` }}>
        <Cover w={620} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1260, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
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

export function ParentShort() {
  useBookFonts();
  const f = useCurrentFrame();
  const endAt = c.e02.from - 6;
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {f < endAt ? <Body /> : <End at={endAt} />}
      <Sub list={P.list.filter((q) => q.id !== "e02")} size={40} style={{ left: 60, right: 140, top: 1480 }} />
      <Sound list={P.list} music="music_short.wav" total={PARENT_FRAMES} bed={0.17} duckTo={0.06} />
    </AbsoluteFill>
  );
}
