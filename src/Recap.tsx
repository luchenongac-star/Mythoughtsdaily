import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_BODY, outlined } from "./theme";
import "./fonts";

const BEAT = (30 * 60) / 132; // cuts land on the music's beat
type Shot = { src: string; caption: string; beats: number };
const r = (n: string) => `recap/${n}.jpg`;
const p = (n: string) => `photos/${n}.jpg`;
const CHAPTERS: { title: string; shots: Shot[] }[] = [
  { title: "NEW LOOKS", shots: [
    { src: r("redshirt"), caption: "Dressed in red", beats: 3 },
    { src: r("salon-white"), caption: "Salon day", beats: 3 },
    { src: r("salon-red"), caption: "Went red!", beats: 3 },
    { src: r("hair"), caption: "Fresh colour check", beats: 3 } ] },
  { title: "PUT IN THE WORK", shots: [
    { src: r("gym"), caption: "Gym days", beats: 3 },
    { src: r("topless1"), caption: "Keeping track", beats: 2 },
    { src: r("topless2"), caption: "Kept showing up", beats: 2 },
    { src: r("tank"), caption: "Feeling it", beats: 3 } ] },
  { title: "GOOD TIMES", shots: [
    { src: r("coffee"), caption: "Coffee break", beats: 3 },
    { src: r("bagels"), caption: "We made bagels!", beats: 4 },
    { src: r("digimon"), caption: "Childhood unlocked", beats: 4 },
    { src: r("lift"), caption: "Twinning", beats: 3 },
    { src: r("concert"), caption: "普通人 Kampung Girl", beats: 4 },
    { src: r("silhouette"), caption: "Sleep No More", beats: 3 } ] },
  { title: "ADVENTURE", shots: [
    { src: r("hotel"), caption: "Camera ready", beats: 3 },
    { src: r("bromo"), caption: "Squad at Bromo", beats: 6 } ] },
  { title: "POKÉMON RUN", shots: [
    { src: p("01-flatlay"), caption: "Gear check", beats: 2 },
    { src: p("22-me-point"), caption: "Gotcha!", beats: 3 },
    { src: p("24-medal"), caption: "Badge earned", beats: 3 } ] },
];
const WALL = ["redshirt", "salon-red", "hair", "gym", "tank", "coffee", "digimon", "bagels", "concert", "hotel", "bromo", "silhouette"];
const INTRO = 6, CARD = 2, OUTRO = 10;

type Seg = { beats: number; node: React.ReactNode };

const Pop: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const s = spring({ frame: useCurrentFrame() - delay, fps: useVideoConfig().fps, config: { damping: 12 } });
  return <div style={{ transform: `scale(${s})`, textAlign: "center" }}>{children}</div>;
};

const Wall: React.FC<{ dim: number }> = ({ dim }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, width: 1080, transform: `translateY(${-f * 1.2}px) scale(1.04)` }}>
        {WALL.map((n) => <Img key={n} src={staticFile(r(n))} style={{ width: 352, height: 469, objectFit: "cover" }} />)}
      </div>
      <AbsoluteFill style={{ background: `rgba(10,12,28,${dim})` }} />
    </AbsoluteFill>
  );
};

const Photo: React.FC<{ shot: Shot; chapter: string }> = ({ shot, chapter }) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 90], [1, 1.07]);
  const full: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <Img src={staticFile(shot.src)} style={{ ...full, filter: "blur(40px) brightness(.45)", transform: "scale(1.2)" }} />
      <div style={{ position: "absolute", top: 220, left: 30, width: 1020, height: 1360, borderRadius: 40, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
        <Img src={staticFile(shot.src)} style={{ ...full, transform: `scale(${zoom})` }} />
      </div>
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: C.yellow }}>{chapter}</div>
      <div style={{ position: "absolute", top: 1630, width: "100%" }}>
        <Pop><span style={outlined(76)}>{shot.caption}</span></Pop>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ lines: [string, number][]; dim: number }> = ({ lines, dim }) => (
  <AbsoluteFill>
    <Wall dim={dim} />
    <AbsoluteFill style={{ justifyContent: "center", gap: 40 }}>
      {lines.map(([t, size], i) => <Pop key={t} delay={i * 8}><span style={outlined(size)}>{t}</span></Pop>)}
    </AbsoluteFill>
  </AbsoluteFill>
);

const SEGMENTS: Seg[] = [
  { beats: INTRO, node: <Title dim={0.55} lines={[["MY", 130], ["2026", 330], ["RECAP", 170]]} /> },
  ...CHAPTERS.flatMap((c, i) => [
    { beats: CARD, node: (
      <AbsoluteFill style={{ background: [C.red, C.blue, C.orange, C.sky, C.dark][i], justifyContent: "center" }}>
        <Pop><span style={outlined(c.title.length > 12 ? 96 : 130)}>{c.title}</span></Pop>
      </AbsoluteFill>) },
    ...c.shots.map((s) => ({ beats: s.beats, node: <Photo shot={s} chapter={c.title} /> })),
  ]),
  { beats: OUTRO, node: <Title dim={0.6} lines={[["THANK YOU 2026", 110], ["HELLO", 180], ["2027!", 280]]} /> },
];

const at = (beats: number) => Math.round(beats * BEAT);
export const RECAP_FRAMES = at(SEGMENTS.reduce((a, s) => a + s.beats, 0));

export const Recap: React.FC = () => {
  let cum = 0;
  return (
    <AbsoluteFill style={{ background: C.dark }}>
      <Audio src={staticFile("audio/run-theme.mp3")} volume={(f) => interpolate(f, [RECAP_FRAMES - 60, RECAP_FRAMES - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {SEGMENTS.map((s, i) => {
        const from = at(cum);
        cum += s.beats;
        return <Sequence key={i} from={from} durationInFrames={at(cum) - from}>{s.node}</Sequence>;
      })}
    </AbsoluteFill>
  );
};
