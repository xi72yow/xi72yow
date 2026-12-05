const DURATION = 7000;
const GLITCH_AT = [0.04, 0.27, 0.69, 0.91];
const GLITCH_LENGTH = 0.01;

const randomPercent = () => `${Math.round(Math.random() * 100)}%`;
const randomPolygon = () =>
  `polygon(${[...new Set(Array.from({ length: 26 }, () => `${randomPercent()} ${randomPercent()}`))].join(",")})`;

// short random clip-path cuts, generated per page load so every visit glitches differently
export function startLogoGlitch(element) {
  const keyframes = [{ offset: 0, clipPath: "none" }];
  for (const offset of GLITCH_AT) {
    keyframes.push({ offset, clipPath: randomPolygon() }, { offset: offset + GLITCH_LENGTH, clipPath: "none" });
  }
  keyframes.push({ offset: 1, clipPath: "none" });
  element.animate(
    keyframes.map((keyframe) => ({ ...keyframe, easing: "step-end" })),
    { duration: DURATION, iterations: Infinity },
  );
}
