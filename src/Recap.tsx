import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT_BODY } from "./theme";
import "./fonts";

// Film-diary look: paper background, serif italics, soft cross-fades.
const PAPER = "#F3EDE2", INK = "#2E2A26", MUTED = "#9A8F80";
const SERIF = "'Cormorant', Georgia, serif";
const handle = delayRender("serif fonts");
Promise.all(([["500-italic", "500", "italic"], ["600-normal", "600", "normal"]] as const).map(([file, weight, style]) =>
  new FontFace("Cormorant", `url(${staticFile(`fonts/cormorant-garamond-latin-${file}.woff2`)})`, { weight, style }).load()
    .then((f) => (document.fonts as unknown as { add(f: FontFace): void }).add(f)),
)).then(() => continueRender(handle));

const BEAT = (30 * 60) / 96; // cuts land on the music's beat
const FADE = 8;
type Shot = { src: string; caption: string };
const r = (n: string) => `recap/${n}.jpg`;
const p = (n: string) => `photos/${n}.jpg`;
type Part = { chapter: string; beats: number } & ({ src: string; caption: string } | { grid: string; caption: string });
const one = (chapter: string, src: string, caption: string, beats = 2): Part => ({ chapter, src, caption, beats });
const many = (chapter: string, grid: string, caption: string): Part => ({ chapter, grid, caption, beats: 6 });
const PARTS: Part[] = [
  one("new looks", r("redshirt"), "dressed in red"),
  one("new looks", r("salon-red"), "went red"),
  one("new looks", r("hair"), "fresh colour"),
  one("showing up", r("gym"), "gym days"),
  one("showing up", r("tank"), "feeling good"),
  many("far from home", "t", "chasing volcanoes"),
  one("far from home", r("bromo"), "sunny days at Bromo", 3),
  many("my people", "f", "better together"),
  one("good times", r("bagels"), "we made bagels"),
  one("good times", r("digimon"), "childhood again"),
  one("good times", r("concert"), "普通人 Kampung Girl"),
  many("little things", "l", "the small joys"),
  one("the Pokémon Run", p("24-medal"), "a badge to keep"),
];
const INTRO = 4, OUTRO = 5; // 48 beats = 30 s
const at = (beats: number) => Math.round(beats * BEAT);

const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: PAPER, opacity: interpolate(useCurrentFrame(), [0, FADE], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>
);

const Text: React.FC<{ children: React.ReactNode; size: number; top: number; color?: string; italic?: boolean }> = ({ children, size, top, color = INK, italic = true }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: SERIF, fontSize: size, lineHeight: 1.1, fontStyle: italic ? "italic" : "normal", fontWeight: italic ? 500 : 600, color }}>{children}</div>
);

const Photo: React.FC<{ shot: Shot; chapter: string; n: number }> = ({ shot, chapter, n }) => {
  const zoom = interpolate(useCurrentFrame(), [0, 90], [1.0, 1.05]);
  return (
    <Fade>
      <Text size={66} top={105} color="#6B5F50">{chapter}</Text>
      <div style={{ position: "absolute", top: 250, left: 60, width: 960, height: 1280, background: "#fff", padding: 18, boxSizing: "border-box", boxShadow: "0 18px 50px rgba(60,45,25,.18)", transform: `rotate(${n % 2 ? 0.7 : -0.7}deg)` }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <Img src={staticFile(shot.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "sepia(.14) saturate(.92)" }} />
        </div>
      </div>
      <Text size={76} top={1600}>{shot.caption}</Text>
    </Fade>
  );
};

const Cover: React.FC<{ src: string; big: string; small: string }> = ({ src, big, small }) => {
  const zoom = interpolate(useCurrentFrame(), [0, 90], [1.08, 1]);
  return (
    <Fade>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(20,30,50,.45), rgba(20,30,50,0) 45%)" }} />
      <Text size={330} top={140} color="#fff" italic={false}>{big}</Text>
      <Text size={92} top={500} color="#fff">{small}</Text>
    </Fade>
  );
};

const Grid: React.FC<{ id: string; caption: string; chapter: string }> = ({ id, caption, chapter }) => {
  const f = useCurrentFrame();
  return (
    <Fade>
      <Text size={66} top={105} color="#6B5F50">{chapter}</Text>
      {[1, 2, 3, 4, 5, 6].map((i) => {
        const t = interpolate(f - (i - 1) * 6, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "absolute", left: 45 + ((i - 1) % 2) * 505, top: 235 + Math.floor((i - 1) / 2) * 448, width: 485, height: 428, background: "#fff", padding: 10, boxSizing: "border-box", boxShadow: "0 12px 30px rgba(60,45,25,.18)", opacity: t, transform: `scale(${0.92 + 0.08 * t})` }}>
            <Img src={staticFile(r(`${id}${i}`))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
      <Text size={76} top={1620}>{caption}</Text>
    </Fade>
  );
};

const SEGMENTS: { beats: number; node: React.ReactNode }[] = [
  { beats: INTRO, node: <Cover src={r("bromo")} big="2026" small="a year in photos" /> },
  ...PARTS.map((s, n) => ({ beats: s.beats, node: "grid" in s
    ? <Grid id={s.grid} caption={s.caption} chapter={s.chapter} />
    : <Photo shot={s} chapter={s.chapter} n={n} /> })),
  { beats: OUTRO, node: (
    <Fade>
      <Text size={110} top={730}>thank you, 2026</Text>
      <div style={{ position: "absolute", top: 930, left: 490, width: 100, height: 3, background: MUTED }} />
      <Text size={90} top={990} color={MUTED}>see you in 2027</Text>
    </Fade>) },
];
export const RECAP_FRAMES = at(SEGMENTS.reduce((a, s) => a + s.beats, 0));

export const Recap: React.FC = () => {
  let cum = 0;
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: FONT_BODY }}>
      <Audio src={staticFile("audio/recap-chill.mp3")} />
      {SEGMENTS.map((s, i) => {
        const from = at(cum);
        cum += s.beats;
        // overlap the next segment so it fades in over this one
        return <Sequence key={i} from={from} durationInFrames={at(cum) - from + FADE}>{s.node}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
