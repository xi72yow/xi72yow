const SCALE = 3;
const FRAME_WIDTH = 19;
const FRAME_HEIGHT = 37;
const FPS = 9;
const STEP = 15;
const APPEAR_DELAY = 5000;
const LOOPS = { idle: [0, 1, 0, 2], jump: [0, 1, 2, 3, 4, 5, 6, 7] };

// pixel sprite that hops across the viewport and occasionally idles
export function startSlime(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const width = FRAME_WIDTH * SCALE;
  const height = FRAME_HEIGHT * SCALE;
  let x = -height;
  let y = 0;
  let step = STEP;
  let row = 1;
  let mode = "jump";
  let frame = 0;
  let lastTick = 0;

  const randomTop = () => Math.floor(Math.random() * (window.innerHeight - height * 2) + height);
  const place = () => {
    canvas.style.left = `${x}px`;
    canvas.style.top = `${y}px`;
  };

  function turnAround() {
    step = -step;
    row = row === 0 ? 1 : 0;
    y = randomTop();
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (now - lastTick < 1000 / FPS) return;
    lastTick = now;

    const loop = LOOPS[mode];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sprite, loop[frame] * FRAME_WIDTH, row * FRAME_HEIGHT, FRAME_WIDTH, FRAME_HEIGHT, 0, 0, width, height);

    if (mode === "jump" && frame > 3 && frame < 7) {
      const leftViewport = step > 0 ? x > window.innerWidth : x < -width;
      if (leftViewport) turnAround();
      else x += step;
      place();
    }

    frame++;
    if (frame >= loop.length) {
      frame = 0;
      if (Math.random() < 0.5) mode = mode === "jump" ? "idle" : "jump";
    }
  }

  y = randomTop();
  place();
  const sprite = new Image();
  sprite.addEventListener("load", () =>
    setTimeout(() => {
      canvas.classList.add("is-visible");
      requestAnimationFrame(tick);
    }, APPEAR_DELAY),
  );
  sprite.src = "/slime.png";

  return {
    position: () => ({ x: x + canvas.width / 2, y: y + 10 }),
  };
}
