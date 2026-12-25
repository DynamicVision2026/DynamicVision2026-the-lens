import type { ReactNode } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Chip, G, K, SearchPill, clamp, inn, pop, s, useBookFonts } from "./kit";

/**
 * 『高校入試数学 最後の15分、最初の一手。』第1章 実戦 — スイカの2等分 Short (1080×1920).
 * Footage: the chapter-1 3D lesson, cut to 5 moments (hs1_clip.mp4, 1080×930, 39.0 s, lesson voices kept).
 *   0.0  HOOK   triangle vs quadrilateral on the scale — 「でも、重さは同じ！」
 *   5.4  (2)    「わたしと半分こ、どこを切る？」「Aから、まっすぐ下！」 4<6 「じゃあ、わたしが右で！」
 *   19.0        「BCのまん中を切ればいいんだ」  24.2 scale balances
 *   27.0 (3)    cut from D(2,0): 中点は使えない → 最初の一手「半分の面積を先に出す」
 *   39.0 QUESTION  Qの座標は？ → comments (answer (−2/3, 20/3))
 *   42.5 END    Volume 1 cover, Amazon
 * Problem (book p.15): A(0,8) B(−4,0) C(6,0) D(2,0). (1) 40 (2) y=−8x+8 through (1,0) (3) Q(−2/3, 20/3).
 */
const CLIP = 39.0, Q_LEN = 3.6, END_LEN = 3.6;
export const HSW_FRAMES = s(CLIP + Q_LEN + END_LEN);
const T_Q = CLIP, T_END = CLIP + Q_LEN;
const VY = 480, VH = 930; // video band
const RED = "#d8372b", YEL = "#f3cf5b", SATO = "#2f9e6a", YUI = "#f08a24", NAVY = "#14213d";

const SUBS: [number, number, "s" | "y", string][] = [
  [0.0, 5.4, "y", "でも、重さは同じ！形がちがっても、ちゃんと半分こだ！"],
  [5.4, 9.3, "s", "ユイさん、わたしと半分こするなら、どこを切る？"],
  [9.4, 11.4, "y", "Aから、まっすぐ下！"],
  [11.4, 16.9, "s", "左の底辺は4、右の底辺は6。右のほうが、大きくなるね。"],
  [17.0, 19.0, "y", "じゃあ、わたしが右で！"],
  [19.0, 24.2, "y", "底辺は10だから、5ずつ。BCの、まん中を切ればいいんだ。"],
  [24.2, 27.0, "y", "てんびんが、ぴったりつり合った！"],
  [27.0, 28.7, "s", "これで2等分するには？"],
  [28.8, 34.7, "y", "Dは、まん中からずれてる。中点の作戦は、使えないです。"],
  [34.8, 39.0, "s", "そういうときは、半分の面積がいくつかを、先に出す。"],
];

function Subs() {
  const f = useCurrentFrame();
  const cur = SUBS.find(([a, b]) => f >= s(a) && f < s(b));
  if (!cur) return null;
  const [a, , who, text] = cur;
  const sato = who === "s";
  return (
    <div style={{ position: "absolute", left: 44, right: 44, top: VY + VH + 46, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
      <div style={{ background: sato ? SATO : YUI, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 32, padding: "4px 22px", borderRadius: 30 }}>{sato ? "佐藤先生" : "ユイ"}</div>
      <div style={{ background: "#fff", border: `5px solid ${sato ? SATO : YUI}`, borderRadius: 26, padding: "16px 28px", fontFamily: G, fontWeight: 700, fontSize: 50, lineHeight: 1.35, color: K.ink, transform: `scale(${0.95 + 0.05 * pop(f, s(a), 8)})`, transformOrigin: "left center" }}>{text}</div>
    </div>
  );
}

/** A callout card on the lower part of the video. */
function Callout({ at, until, children, color = NAVY, top = VY + VH - 190 }: { at: number; until: number; children: ReactNode; color?: string; top?: number }) {
  const f = useCurrentFrame();
  if (f < s(at) || f >= s(until)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ background: color, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 52, padding: "14px 38px", borderRadius: 22, border: "4px solid #fff", boxShadow: "0 10px 0 rgba(0,0,0,0.25)", transform: `scale(${pop(f, s(at), 8)})`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
}

function TopBand() {
  const f = useCurrentFrame();
  const hook = f < s(5.4);
  const stage3 = f >= s(27.0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: VY, background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 190, right: 30, top: 132, display: "flex", gap: 14 }}>
        <div style={{ background: RED, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 34, padding: "6px 22px", borderRadius: 40 }}>高校入試 数学</div>
        <div style={{ background: "#fff", color: K.ink, fontFamily: G, fontWeight: 700, fontSize: 34, padding: "6px 22px", borderRadius: 40 }}>第1章 放物線と面積</div>
      </div>
      {hook ? (
        <div style={{ position: "absolute", left: 30, right: 30, top: 248, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff", lineHeight: 1.2, transform: `scale(${0.9 + 0.1 * pop(f, 0, 8)})` }}>
          <div style={{ fontSize: 66 }}>三角形と四角形。形はバラバラ…</div>
          <div style={{ fontSize: 92, color: YEL, marginTop: 8 }}>なのに同じ重さ！？</div>
        </div>
      ) : (
        <div key={stage3 ? "3" : "2"} style={{ position: "absolute", left: 30, right: 30, top: 256, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff", opacity: inn(f, stage3 ? s(27.0) : s(5.4), 6) }}>
          <div style={{ fontSize: 40, color: "rgba(255,255,255,0.8)" }}>スイカ＝△ABC　A(0, 8)　B(−4, 0)　C(6, 0)</div>
          <div style={{ fontSize: 64, marginTop: 18 }}>{stage3 ? <>(3) <span style={{ color: YEL }}>D(2, 0)</span> から切って半分こ</> : <>(2) <span style={{ color: YEL }}>点A</span> から切って半分こ</>}</div>
        </div>
      )}
      <Img src={staticFile("last15/cover_hs1.jpg")} style={{ position: "absolute", left: 30, top: 50, width: 132, transform: "rotate(-4deg)", boxShadow: "0 10px 26px rgba(0,0,0,0.5)", borderRadius: 3 }} />
    </div>
  );
}

function Question() {
  const f = useCurrentFrame() - s(T_Q);
  if (f < 0) return null;
  const pulse = 1 + 0.05 * Math.sin(f / 3);
  return (
    <AbsoluteFill style={{ background: `rgba(14,26,44,${Math.min(0.94, f / 6)})` }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 360, textAlign: "center", fontFamily: G, fontWeight: 700, color: "#fff" }}>
        <div style={{ display: "inline-block", fontSize: 54, background: RED, padding: "8px 38px", borderRadius: 50, transform: `scale(${pop(f, 0, 8)})` }}>では、問題！</div>
        <div style={{ fontSize: 66, lineHeight: 1.42, marginTop: 50, opacity: inn(f, 5, 6) }}>Dから辺AB上の点Qまで切って、<br />ぴったり半分こ。<br /><span style={{ color: YEL, fontSize: 100 }}>Qの座標は？</span></div>
        <div style={{ fontSize: 44, marginTop: 40, color: "rgba(255,255,255,0.88)", opacity: inn(f, 22, 6) }}>ヒント：全体40 → △QBD＝20、BD＝6</div>
        <div style={{ display: "inline-flex", alignItems: "center", marginTop: 60, fontSize: 66, background: "#fff", color: K.ink, padding: "14px 46px", borderRadius: 60, transform: `scale(${pop(f, 32, 8) * pulse})` }}>💬 答えはコメントで！</div>
      </div>
    </AbsoluteFill>
  );
}

function BookEnd() {
  const f = useCurrentFrame();
  const b = pop(f, 2, 10);
  return (
    <AbsoluteFill style={{ background: K.night }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 38%, rgba(243,207,91,0.16) 0deg 10deg, transparent 10deg 20deg)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, transparent 30%, ${K.night} 78%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: G, fontWeight: 700, fontSize: 60, color: "#fff" }}>この解き方は<span style={{ color: YEL }}>第1章</span>に。</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("last15/cover_hs1.jpg")} style={{ width: 560, transform: `scale(${0.3 + 0.7 * b}) rotate(-3deg)`, boxShadow: "0 50px 110px rgba(0,0,0,0.75)", borderRadius: 4 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontFamily: G, fontWeight: 700, fontSize: 44, color: "#fff", opacity: inn(f, 10, 6) }}>中3・高校受験　全12章・<span style={{ color: YEL }}>動画解説つき</span></div>
        <div style={{ transform: `scale(${pop(f, 14, 8)})` }}><Chip style={{ fontSize: 76, padding: "14px 60px" }}>Amazonで発売中</Chip></div>
        <div style={{ opacity: inn(f, 20, 8) }}><SearchPill q="高校入試数学 最後の15分" scale={1.05} /></div>
      </div>
    </AbsoluteFill>
  );
}

const Sx = ({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={70} layout="none"><Audio src={staticFile(`last15/sfxp/${src}.wav`)} volume={volume * 0.6} /></Sequence>
);

export function HsWatermelonShort() {
  useBookFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Sequence durationInFrames={s(CLIP)} layout="none">
        <div style={{ position: "absolute", left: 0, top: VY, width: 1080, height: VH, overflow: "hidden" }}>
          <OffthreadVideo src={staticFile("last15/hs1_clip.mp4")} style={{ width: 1080, height: VH }} />
        </div>
      </Sequence>
      <div style={{ position: "absolute", left: 0, right: 0, top: VY + VH, bottom: 0, background: "#f7f4ec" }} />
      <TopBand />
      <Callout at={11.6} until={16.9}>底辺　左 4 ＜ 右 6</Callout>
      <Callout at={20.2} until={27.0} color={RED}>BCのまん中 (1, 0) を通る！</Callout>
      <Callout at={35.2} until={39.0} color={K.orange}>最初の一手：40 ÷ 2 ＝ 20 を先に</Callout>
      <Subs />
      <Question />
      <Sequence from={s(T_END)}><BookEnd /></Sequence>
      {/* flash on the hook */}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.9, 0], clamp), pointerEvents: "none" }} />
      <Sx at={0} src="hit" volume={0.5} />
      <Sx at={s(11.6)} src="pop" volume={0.5} />
      <Sx at={s(20.2)} src="chime" volume={0.5} />
      <Sx at={s(35.2)} src="chime" volume={0.55} />
      <Sx at={s(T_Q)} src="hit" volume={0.5} />
      <Sx at={s(T_Q) + 32} src="pop" volume={0.5} />
      <Sx at={s(T_END)} src="whoosh" volume={0.4} />
      <Sx at={s(T_END) + 14} src="chime" volume={0.5} />
      <Sequence from={s(T_Q) - 6} layout="none">
        <Audio src={staticFile("last15/music_cookie.wav")} volume={(fr: number) => 0.28 * interpolate(fr, [0, 10], [0, 1], clamp)} />
      </Sequence>
    </AbsoluteFill>
  );
}
