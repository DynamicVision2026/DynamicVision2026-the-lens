import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import durations from "./durations.json";
import narr from "../../../last15-narration.json";
import chars from "./chars.json";

/**
 * 『中学受験算数 最後の15分、最初の一手。』 ad look = the book's own cover: night navy, the orange 残り15分 wedge,
 * yellow for the answer, cream dotted 黄金の下書き pad in Klee One handwriting, BIZ UDPGothic for everything else.
 */
export const K = {
  night: "#0e1a26",
  night2: "#17263a",
  line: "#2c3e56",
  orange: "#c9541f",
  orangeSoft: "#fbe3d6",
  yellow: "#f3cf5b",
  white: "#ffffff",
  cream: "#fbf6ea",
  dot: "rgba(200,84,31,0.18)",
  ink: "#1b2733",
  blue: "#1f5f8b",
  muted: "#5c6b7a",
  green: "#2f9e6a",
  red: "#d8372b",
};
export const G = '"BIZ UDPGothic", "Noto Sans CJK JP", sans-serif';
export const HANDF = '"Klee One", "BIZ UDPGothic", sans-serif';
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const s = (sec: number) => Math.round(sec * 30);

const D = durations as Record<string, number>;
export const TEXT = Object.fromEntries((narr as { lines: { id: string; text: string }[] }).lines.map((l) => [l.id, l.text]));
export type Cue = { id: string; text: string; from: number; dur: number; end: number };
/** [id, gap-before (s)] → frame cues from the narration lengths */
export function plan(seq: [string, number][]) {
  let t = 0;
  const cues: Record<string, Cue> = {};
  const list: Cue[] = [];
  for (const [id, gap] of seq) {
    t += gap;
    const c = { id, text: TEXT[id], from: s(t), dur: s(D[id] ?? 1), end: s(t + (D[id] ?? 1)) };
    cues[id] = c;
    list.push(c);
    t += D[id] ?? 1;
  }
  return { cues, list, end: s(t) };
}

/** Loads the two book fonts (every glyph the videos use) before the first frame is taken. */
export function useBookFonts() {
  const [h] = useState(() => delayRender("book fonts"));
  useEffect(() => {
    const css = ["last15/fonts/biz/400.css", "last15/fonts/biz/700.css", "last15/fonts/klee/600.css"];
    const loads = css.map(
      (href) =>
        new Promise<void>((res) => {
          const url = staticFile(href);
          if (document.querySelector(`link[href="${url}"]`)) return res();
          const l = document.createElement("link");
          l.rel = "stylesheet";
          l.href = url;
          l.onload = () => res();
          l.onerror = () => res();
          document.head.appendChild(l);
        }),
    );
    const text = (chars as string) + Object.values(TEXT).join("");
    Promise.all(loads)
      .then(() => Promise.all([document.fonts.load(`400 40px "BIZ UDPGothic"`, text), document.fonts.load(`700 40px "BIZ UDPGothic"`, text), document.fonts.load(`600 40px "Klee One"`, text)]))
      .then(() => document.fonts.ready)
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
}

export function pop(f: number, at: number, damping = 12) {
  return f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness: 170 } });
}
export function inn(f: number, at: number, d = 14) {
  return interpolate(f, [at, at + d], [0, 1], clamp);
}
/** visible between a and b with short fades */
export function win(f: number, a: number, b: number, e = 8) {
  return interpolate(f, [a, a + e, b - e, b], [0, 1, 1, 0], clamp);
}

export function Night({ children }: { children?: ReactNode }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.night }}>
      <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 50% 40%, ${K.night2}, ${K.night} 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "44px 44px", transform: `translateY(${(f * 0.4) % 44}px)` }} />
      {children}
    </AbsoluteFill>
  );
}
export function Cream({ children }: { children?: ReactNode }) {
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${K.dot} 2.4px, transparent 2.4px)`, backgroundSize: "36px 36px" }} />
      {children}
    </AbsoluteFill>
  );
}

/** The cover's clock: navy face, white ticks, the orange wedge = the last 15 minutes. `wedge` 0..1 grows it. */
export function BookClock({ size, wedge, hand = 1, style }: { size: number; wedge: number; hand?: number; style?: CSSProperties }) {
  const r = size / 2;
  const a = (-90 - 90 * wedge) * (Math.PI / 180); // wedge from 12 o'clock back to 9 o'clock
  const x = r + (r - 6) * Math.cos(a), y = r + (r - 6) * Math.sin(a);
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const t = (i * 30 * Math.PI) / 180;
    return <line key={i} x1={r + (r - 26) * Math.sin(t)} y1={r - (r - 26) * Math.cos(t)} x2={r + (r - (i % 3 ? 44 : 58)) * Math.sin(t)} y2={r - (r - (i % 3 ? 44 : 58)) * Math.cos(t)} stroke="#fff" strokeWidth={i % 3 ? 7 : 11} strokeLinecap="round" />;
  });
  const ha = (-90 * hand - 0) * (Math.PI / 180);
  return (
    <svg width={size} height={size} style={style}>
      <circle cx={r} cy={r} r={r - 4} fill="#16233a" stroke="#3a5272" strokeWidth={6} />
      {wedge > 0.001 && <path d={`M${r},${r} L${r},${10} A${r - 6},${r - 6} 0 0 0 ${x},${y} Z`} fill={K.orange} />}
      {ticks}
      <line x1={r} y1={r} x2={r + (r * 0.62) * Math.sin(ha)} y2={r - (r * 0.62) * Math.cos(ha)} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <line x1={r} y1={r} x2={r} y2={r - r * 0.48} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.0} />
      <circle cx={r} cy={r} r={16} fill={K.yellow} />
    </svg>
  );
}

/** Cream dotted pad with the 黄金の下書き tab, as in the book. */
export function Pad({ children, style, label = "黄金の下書き" }: { children?: ReactNode; style?: CSSProperties; label?: string }) {
  return (
    <div style={{ position: "absolute", background: K.cream, borderRadius: 22, border: `3px solid #e8dcc2`, boxShadow: "0 30px 70px rgba(0,0,0,0.28)", backgroundImage: `radial-gradient(${K.dot} 2.4px, transparent 2.4px)`, backgroundSize: "34px 34px", ...style }}>
      <div style={{ position: "absolute", left: 30, top: -26, background: K.orange, color: "#fff", fontFamily: G, fontWeight: 700, fontSize: 30, padding: "6px 22px", borderRadius: 26 }}>{label}</div>
      {children}
    </div>
  );
}

/** handwriting that writes itself in (clip from the left) */
export function Hand({ text, at, d = 16, size = 44, color = K.ink, style }: { text: string; at: number; d?: number; size?: number; color?: string; style?: CSSProperties }) {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + d], [0, 100], clamp);
  return <div style={{ position: "absolute", fontFamily: HANDF, fontWeight: 600, fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -2%)`, ...style }}>{text}</div>;
}

export function Chip({ children, bg = K.orange, color = "#fff", style }: { children: ReactNode; bg?: string; color?: string; style?: CSSProperties }) {
  return <div style={{ display: "inline-flex", alignItems: "center", background: bg, color, fontFamily: G, fontWeight: 700, borderRadius: 999, padding: "8px 26px", ...style }}>{children}</div>;
}

export function Cover({ w, style }: { w: number; style?: CSSProperties }) {
  return <Img src={staticFile("last15/cover.jpg")} style={{ width: w, height: (w * 2034) / 1440, borderRadius: 8, boxShadow: "0 40px 90px rgba(0,0,0,0.5), 0 0 0 2px rgba(255,255,255,0.08)", ...style }} />;
}

/** Amazon search pill (no logo): 「Amazonで検索」 + the query */
export function SearchPill({ q, scale = 1, style }: { q: string; scale?: number; style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 * scale, background: "#fff", borderRadius: 999, padding: `${14 * scale}px ${30 * scale}px`, boxShadow: "0 16px 40px rgba(0,0,0,0.3)", fontFamily: G, ...style }}>
      <svg width={42 * scale} height={42 * scale} viewBox="0 0 42 42">
        <circle cx="18" cy="18" r="12" fill="none" stroke={K.ink} strokeWidth="5" />
        <line x1="27" y1="27" x2="38" y2="38" stroke={K.ink} strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span style={{ fontSize: 38 * scale, fontWeight: 700, color: K.ink, whiteSpace: "nowrap" }}>{q}</span>
    </div>
  );
}

/** Narration audio for every cue + a music bed ducked under speech. */
export function Sound({ list, music, total, bed = 0.16, duckTo = 0.07 }: { list: Cue[]; music: string; total: number; bed?: number; duckTo?: number }) {
  const vol = (fr: number) => {
    const speaking = list.some((c) => fr >= c.from - 6 && fr <= c.end + 6);
    const fadeIn = interpolate(fr, [0, 20], [0, 1], clamp);
    const fadeOut = interpolate(fr, [total - 45, total], [1, 0.35], clamp);
    return (speaking ? duckTo : bed) * fadeIn * fadeOut;
  };
  return (
    <>
      {list.map((c) => (
        <Sequence key={c.id} from={c.from} durationInFrames={c.dur + 15} layout="none">
          <Audio src={staticFile(`last15/voice/${c.id}.wav`)} />
        </Sequence>
      ))}
      <Audio src={staticFile(`last15/${music}`)} volume={vol} />
    </>
  );
}
export function Sfx({ at, src, volume = 0.5 }: { at: number; src: string; volume?: number }) {
  if (at < 0) return null;
  return (
    <Sequence from={Math.round(at)} durationInFrames={60} layout="none">
      <Audio src={staticFile(`last15/sfx/${src}.wav`)} volume={volume} />
    </Sequence>
  );
}

/** Subtitle line for sound-off viewing. */
export function Sub({ list, style, size = 44, dark = true }: { list: Cue[]; style?: CSSProperties; size?: number; dark?: boolean }) {
  const f = useCurrentFrame();
  const c = list.find((q) => f >= q.from && f < q.end + 8);
  if (!c) return null;
  const o = interpolate(f, [c.from, c.from + 4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", display: "flex", justifyContent: "center", opacity: o, ...style }}>
      <div style={{ background: dark ? "rgba(8,14,22,0.82)" : "rgba(255,255,255,0.92)", color: dark ? "#fff" : K.ink, fontFamily: G, fontWeight: 700, fontSize: size, lineHeight: 1.45, padding: "10px 28px", borderRadius: 14, textAlign: "center", maxWidth: "100%" }}>{c.text}</div>
    </div>
  );
}
