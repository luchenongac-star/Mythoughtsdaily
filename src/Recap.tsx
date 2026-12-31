import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT_BODY } from "./theme";
import "./fonts";

// Hype-reel look: full screen, big bold type, flash and punch-in on every cut.
const ACCENT = "#D7FF3E";
const BEAT = (30 * 60) / 132; // cuts land on the music's beat
type Shot = { src: string; caption: string };
const r = (n: string) => `recap/${n}.jpg`;
const p = (n: string) => `photos/${n}.jpg`;
type Part = { chapter: string; beats: number } & ({ src: string; caption: string } | { grid: string; caption: string });
const one = (chapter: string, src: string, caption: string, beats = 2): Part => ({ chapter, src, caption, beats });
const many = (chapter: string, grid: string, caption: string): Part => ({ chapter, grid, caption, beats: 5 });
const PARTS: Part[] = [
  one("new looks", r("redshirt"), "dressed in red"),
  one("new looks", r("salon-white"), "salon day"),
  one("new looks", r("salon-red"), "went red"),
  one("new looks", r("hair"), "fresh colour"),
  one("showing up", r("gym"), "gym days"),
  one("showing up", r("topless2"), "hard work showing"),
  one("showing up", r("tank"), "feeling good"),
  one("showing up", r("hyrox"), "HYROX day"),
  one("showing up", r("flex"), "flex with love"),
  one("far from home", r("hotel"), "camera ready"),
  many("far from home", "t", "chasing volcanoes"),
  one("far from home", r("bromo"), "sunny days at Bromo", 5),
  many("my people", "f", "better together"),
  one("my people", r("crust"), "keep it crisp"),
  one("good times", r("bagels"), "we made bagels"),
  one("good times", r("digimon"), "childhood again"),
  one("good times", r("concert"), "普通人 Kampung Girl"),
  one("good times", r("silhouette"), "Sleep No More"),
  many("little things", "l", "the small joys"),
  one("good times", p("22-me-point"), "Pokémon Run day"),
];
const INTRO = 6, OUTRO = 8; // 66 beats = 30 s
const at = (beats: number) => Math.round(beats * BEAT);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const punch = (f: number) => interpolate(f, [0, 6, 40], [1.22, 1.04, 1.0], clamp);
const BOLD: React.CSSProperties = { fontFamily: FONT_BODY, fontWeight: 800, textTransform: "uppercase", textAlign: "center", width: "100%", color: "#fff", lineHeight: 1.02, textShadow: "0 6px 30px rgba(0,0,0,.6)" };

const Text: React.FC<{ children: React.ReactNode; size: number; top: number; color?: string; delay?: number }> = ({ children, size, top, color = "#fff", delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  return (
    <div style={{ ...BOLD, position: "absolute", top, fontSize: size, color, opacity: f < 0 ? 0 : 1, transform: `scale(${interpolate(f, [0, 5], [1.5, 1], clamp)})` }}>{children}</div>
  );
};


const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", top: 100, width: "100%", display: "flex", justifyContent: "center" }}>
    <span style={{ fontFamily: FONT_BODY, fontWeight: 800, textTransform: "uppercase", fontSize: 42, letterSpacing: 4, background: ACCENT, color: "#111", padding: "8px 28px" }}>{children}</span>
  </div>
);

const Photo: React.FC<{ shot: Shot; chapter: string; n: number }> = ({ shot, chapter, n }) => {
  const f = useCurrentFrame();
  const full: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ background: "#0b0b0d" }}>
      <Img src={staticFile(shot.src)} style={{ ...full, filter: "blur(45px) brightness(.4) saturate(1.5)", transform: "scale(1.25)" }} />
      <div style={{ position: "absolute", top: 200, left: 0, width: 1080, height: 1440, overflow: "hidden" }}>
        <Img src={staticFile(shot.src)} style={{ ...full, filter: "contrast(1.12) saturate(1.2)", transform: `scale(${punch(f)}) rotate(${interpolate(f, [0, 6], [n % 2 ? 2 : -2, 0], clamp)}deg)` }} />
      </div>
      <Label>{chapter}</Label>
      <Text size={shot.caption.length > 14 ? 80 : 104} top={1660}>{shot.caption}</Text>
    </AbsoluteFill>
  );
};

const SWAP: Record<string, string> = { f6: "lift", l3: "coffee" };

const Grid: React.FC<{ id: string; caption: string; chapter: string }> = ({ id, caption, chapter }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0b0b0d" }}>
      {[1, 2, 3, 4, 5, 6].map((i) => {
        const t = f - (i - 1) * 3;
        return (
          <div key={i} style={{ position: "absolute", left: ((i - 1) % 2) * 543, top: 200 + Math.floor((i - 1) / 2) * 483, width: 537, height: 477, overflow: "hidden", opacity: t < 0 ? 0 : 1 }}>
            <Img src={staticFile(r(SWAP[`${id}${i}`] ?? `${id}${i}`))} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.12) saturate(1.2)", transform: `scale(${punch(t)})` }} />
          </div>
        );
      })}
      <Label>{chapter}</Label>
      <Text size={caption.length > 14 ? 80 : 104} top={1690} color={ACCENT} delay={18}>{caption}</Text>
    </AbsoluteFill>
  );
};

// The first frame is the thumbnail: photo and full title, no animation delay.
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile(r("salon-red"))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, 80], [1, 1.08], clamp)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0) 55%, rgba(0,0,0,.75))" }} />
      <div style={{ ...BOLD, position: "absolute", top: 1330, fontSize: 110 }}>this was my</div>
      <div style={{ ...BOLD, position: "absolute", top: 1440, fontSize: 340, color: ACCENT }}>2026</div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Img src={staticFile(r("bromo"))} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(.45) saturate(1.2)", transform: `scale(${punch(useCurrentFrame())})` }} />
    <Text size={120} top={520}>what a year.</Text>
    <Text size={160} top={820} delay={Math.round(BEAT)}>bring on</Text>
    <Text size={400} top={1010} color={ACCENT} delay={Math.round(BEAT * 2)}>2027</Text>
  </AbsoluteFill>
);

const SEGMENTS: { beats: number; node: React.ReactNode }[] = [
  { beats: INTRO, node: <Cover /> },
  ...PARTS.map((s, n) => ({ beats: s.beats, node: "grid" in s
    ? <Grid id={s.grid} caption={s.caption} chapter={s.chapter} />
    : <Photo shot={s} chapter={s.chapter} n={n} /> })),
  { beats: OUTRO, node: <Outro /> },
];
export const RECAP_FRAMES = at(SEGMENTS.reduce((a, s) => a + s.beats, 0));

export const Recap: React.FC = () => {
  let cum = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SEGMENTS.map((s, i) => {
        const from = at(cum);
        cum += s.beats;
        return <Sequence key={i} from={from} durationInFrames={at(cum) - from}>{s.node}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
