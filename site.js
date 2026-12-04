// All artwork is drawn locally. The same projection drives the exploded and seated views.
const canvas = document.querySelector("#sculpture");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const assemble = document.querySelector("#assemble");
let visible = true;
let angle = -0.68;
let expansion = 1;
let target = 1;
let pointer = null;
let lastFrame = 0;
let frame = 0;
let width, height, scale;
let tilt = (28 * Math.PI) / 180;
let depthFactor = 0.47;
let heightFactor = 0.88;

function fit(surface) {
  const rect = surface.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  surface.width = Math.max(1, Math.round(rect.width * dpr));
  surface.height = Math.max(1, Math.round(rect.height * dpr));
  surface.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  return rect;
}
function project(x, z, y) {
  const depth = x * Math.sin(angle) + z * Math.cos(angle);
  return [
    width / 2 + scale * (x * Math.cos(angle) - z * Math.sin(angle)),
    height * 0.526 + scale * (depth * depthFactor - y * heightFactor),
  ];
}
function polygon(points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.65;
    ctx.stroke();
  }
}
function onTop(x, z, y, draw) {
  const p = project(x, z, y),
    a = project(x + 1, z, y),
    b = project(x, z + 1, y);
  ctx.save();
  ctx.transform(a[0] - p[0], a[1] - p[1], b[0] - p[0], b[1] - p[1], p[0], p[1]);
  draw();
  ctx.restore();
}
function plate(x, z, y, w, d, h, colors, paint) {
  const corners = [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ];
  const top = corners.map(([a, b]) => project(a, b, y));
  const base = corners.map(([a, b]) => project(a, b, y - h));
  const sides = [0, 1, 2, 3].sort(
    (a, b) => top[a][1] + top[(a + 1) % 4][1] - top[b][1] - top[(b + 1) % 4][1],
  );
  for (const i of sides) {
    const j = (i + 1) % 4;
    polygon([base[i], base[j], top[j], top[i]], colors[1 + (i % 2)]);
  }
  polygon(top, colors[0], colors[3]);
  if (paint) onTop(x, z, y, paint);
}
function circuitry() {
  ctx.lineWidth = 0.72;
  for (let side = 0; side < 4; side++) {
    ctx.save();
    ctx.rotate((side * Math.PI) / 2);
    for (let i = 0; i < 29; i++) {
      const x = -51 + i * 3.55,
        bend = 37 + (i % 6) * 3;
      ctx.strokeStyle = ["#aa7e95", "#d89773", "#886785", "#d6a48e"][i % 4];
      ctx.beginPath();
      ctx.moveTo(x * 0.58, 22);
      ctx.lineTo(x * 0.58, bend - 9);
      ctx.lineTo(x, bend);
      ctx.lineTo(x, 58);
      ctx.stroke();
      ctx.fillStyle = "#ffcb9a";
      ctx.fillRect(x - 1.05, 57, 2.1, 4);
    }
    ctx.restore();
  }
  for (const x of [-55, 55])
    for (const z of [-55, 55]) {
      ctx.fillStyle = "#b0a0ac";
      ctx.beginPath();
      ctx.arc(x, z, 2.8, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#201b28";
      ctx.fillRect(x - 1, z - 1, 2, 2);
    }
}
function render() {
  ctx.clearRect(0, 0, width, height);
  const board = -25 - 20 * expansion,
    wafer = -12 + 6 * expansion,
    lid = 2 + 53 * expansion;
  onTop(0, 0, board - 11, () => {
    ctx.strokeStyle = "#c2a8d838";
    ctx.lineWidth = 0.55;
    for (let i = -90; i <= 90; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, -90);
      ctx.lineTo(i, 90);
      ctx.moveTo(-90, i);
      ctx.lineTo(90, i);
      ctx.stroke();
    }
  });
  plate(
    0,
    0,
    board,
    134,
    134,
    5,
    ["#514454", "#322b3e", "#766379", "#a18a9e"],
    circuitry,
  );
  // Package contacts and memory banks share the board's projection.
  const banks = [];
  for (let side of [-1, 1])
    for (let n = -2; n <= 2; n++)
      banks.push([side * 48, n * 13], [n * 13, side * 48]);
  banks.sort((a, b) => project(...a, 0)[1] - project(...b, 0)[1]);
  for (const [x, z] of banks)
    plate(x, z, board + 3, 7, 7, 3, ["#a694a8", "#4b3e51", "#6b576c"]);
  if (expansion > 0.03) {
    ctx.setLineDash([2.5, 4]);
    ctx.strokeStyle = "#e2b9a080";
    ctx.lineWidth = 0.8;
    for (const x of [-38, 38])
      for (const z of [-38, 38]) {
        ctx.beginPath();
        ctx.moveTo(...project(x, z, board + 2));
        ctx.lineTo(...project(x, z, lid - 4));
        ctx.stroke();
      }
    ctx.setLineDash([]);
  }
  plate(
    0,
    0,
    wafer,
    98,
    98,
    4,
    ["#b88b75", "#65474a", "#8d6864", "#e4bda3"],
    () => {
      ctx.fillStyle = "#493749";
      ctx.fillRect(-45, -45, 90, 90);
      for (let row = 0; row < 14; row++)
        for (let col = 0; col < 14; col++) {
          ctx.fillStyle = ["#b08ba7", "#906f86", "#dab095", "#786579"][
            (row * 7 + col * 3 + Math.floor(col / 3)) % 4
          ];
          ctx.fillRect(-43 + col * 6.15, -43 + row * 6.15, 5.5, 5.5);
        }
    },
  );
  plate(
    0,
    0,
    lid,
    85,
    85,
    7,
    ["#ffc295", "#955d55", "#c18368", "#ffdcba"],
    () => {
      const gradient = ctx.createLinearGradient(-42, -42, 42, 42);
      gradient.addColorStop(0, "#ffdbc0");
      gradient.addColorStop(0.44, "#e9a97e");
      gradient.addColorStop(0.65, "#ffd2ac");
      gradient.addColorStop(1, "#b97763");
      ctx.fillStyle = gradient;
      ctx.fillRect(-41, -41, 82, 82);
      ctx.strokeStyle = "#875449";
      ctx.lineWidth = 0.45;
      ctx.strokeRect(-37, -37, 74, 74);
      ctx.fillStyle = "#66403b";
      ctx.font = "bold 18px monospace";
      ctx.fillText("</>", -30, -3);
      ctx.font = "bold 5.7px monospace";
      ctx.fillText("OJASV / CORE", -30, 8);
      for (let i = 0; i < 30; i++) {
        ctx.fillRect(-30 + i * 1.4, 19, 0.5 + (i % 3) * 0.23, 7);
      }
      ctx.beginPath();
      ctx.arc(30, -29, 2, 0, 7);
      ctx.fill();
    },
  );
}
function tick(time) {
  frame = 0;
  if (!visible || document.hidden) return;
  const dt = Math.min((time - lastFrame) / 1000, 0.05);
  if (time - lastFrame >= 32) {
    if (!motion.matches && !pointer) angle += dt * 0.115;
    expansion +=
      (target - expansion) * (motion.matches ? 1 : Math.min(1, dt * 7));
    if (Math.abs(target - expansion) < 0.002) expansion = target;
    render();
    lastFrame = time;
  }
  if ((!motion.matches && !pointer) || target !== expansion) wake();
}
function wake() {
  if (!frame && visible && !document.hidden)
    frame = requestAnimationFrame(tick);
}
assemble.onclick = () => {
  target = 1 - target;
  assemble.textContent = target ? "Assemble" : "Explode";
  assemble.setAttribute("aria-pressed", String(!target));
  wake();
};
motion.addEventListener("change", wake);

function orbit(yawDelta, tiltDelta) {
  angle += yawDelta;
  // Stay above the board so the component faces remain in depth order.
  tilt = Math.max(Math.PI / 36, Math.min(Math.PI * 0.46, tilt + tiltDelta));
  depthFactor = Math.sin(tilt);
  heightFactor = Math.cos(tilt);
  render();
}
const orbitHint = document.querySelector("#orbit-hint");
const coarsePointer = matchMedia("(pointer: coarse)");
let unlocked = false;
let tap = null;
// Touch scrolls the page until a tap unlocks the canvas; a second tap locks it.
function setUnlocked(value) {
  unlocked = value;
  canvas.classList.toggle("unlocked", value);
  if (coarsePointer.matches) {
    orbitHint.textContent = value
      ? "Drag to rotate · tap to lock"
      : "Tap to rotate & tilt";
    canvas.setAttribute(
      "aria-label",
      value
        ? "Exploded compute module, unlocked. Drag to rotate and tilt, or use all four arrow keys. Tap to lock."
        : "Exploded compute module. Tap to unlock, then drag to rotate and tilt, or use all four arrow keys.",
    );
  } else {
    orbitHint.textContent = "Drag to rotate & tilt";
    canvas.setAttribute(
      "aria-label",
      "Exploded compute module. Drag horizontally to rotate and vertically to tilt, or use all four arrow keys.",
    );
  }
}
coarsePointer.addEventListener("change", () => setUnlocked(unlocked));
canvas.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0 || pointer) return;
  if (event.pointerType === "touch") {
    tap = { x: event.clientX, y: event.clientY, t: performance.now() };
    if (!unlocked) return;
  }
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
};
canvas.onpointerup = (event) => {
  if (event.pointerType !== "touch" || !tap) return;
  const moved = Math.hypot(event.clientX - tap.x, event.clientY - tap.y);
  if (moved < 10 && performance.now() - tap.t < 400) setUnlocked(!unlocked);
  tap = null;
};
canvas.onpointercancel = () => {
  tap = null;
};
canvas.onpointermove = (event) => {
  if (!pointer || event.pointerId !== pointer.id) return;
  orbit(
    (event.clientX - pointer.x) * 0.012,
    (event.clientY - pointer.y) * 0.009,
  );
  pointer.x = event.clientX;
  pointer.y = event.clientY;
};
canvas.onlostpointercapture = (event) => {
  if (pointer?.id !== event.pointerId) return;
  pointer = null;
  wake();
};
const orbitKeys = {
  ArrowLeft: [-0.14, 0],
  ArrowRight: [0.14, 0],
  ArrowUp: [0, 0.09],
  ArrowDown: [0, -0.09],
};
canvas.onkeydown = (event) => {
  const delta = orbitKeys[event.key];
  if (!Array.isArray(delta)) return;
  event.preventDefault();
  orbit(...delta);
};
new ResizeObserver(() => {
  ({ width, height } = fit(canvas));
  scale = Math.min(width / 215, height / 198);
  render();
  wake();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible && unlocked) setUnlocked(false);
  wake();
}).observe(canvas);
document.addEventListener("visibilitychange", wake);
if (coarsePointer.matches) setUnlocked(false);
wake();

// Covers share a 600 × 260 print area. Each uses its project's data as a visual motif.
const coverDrawings = [drawManifold, drawTrajectory, drawPrint, drawVault];
function path(p, points, ink, weight = 1, fill) {
  p.beginPath();
  points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (fill) {
    p.closePath();
    p.fillStyle = fill;
    p.fill();
  }
  if (ink) {
    p.strokeStyle = ink;
    p.lineWidth = weight;
    p.stroke();
  }
}
function wash(p, stops) {
  const fade = p.createLinearGradient(-280, -110, 250, 150);
  stops.forEach((color, i) => fade.addColorStop(i / (stops.length - 1), color));
  p.fillStyle = fade;
  p.fillRect(-520, -230, 1040, 460);
}
function drawManifold(p, offset) {
  wash(p, ["#e8d1c9", "#d5b7bd", "#ac90ab"]);
  const surface = (u, v) => {
    const peaks =
      1.24 * Math.exp(-((u + 0.3) ** 2 / 0.25 + (v - 0.12) ** 2 / 0.28)) +
      0.82 * Math.exp(-((u - 0.55) ** 2 / 0.12 + (v + 0.42) ** 2 / 0.24));
    return [
      35 + u * 151 + v * 86 + offset * peaks * 4,
      58 + u * 14 - v * 46 - peaks * 111 + 12 * Math.sin(u * 4 + v * 2),
    ];
  };
  for (let i = 0; i < 54; i++) {
    const v = 1 - i / 27,
      next = v - 1 / 27,
      front = [],
      back = [];
    for (let j = 0; j <= 60; j++) {
      const u = -1 + j / 30;
      front.push(surface(u, v));
      back.push(surface(u, next));
    }
    const hue = 256 + i * 1.32,
      light = 34 + i * 0.57;
    path(
      p,
      [...front, ...back.reverse()],
      null,
      0,
      `hsl(${hue} 39% ${light}%)`,
    );
    path(p, front, "#49254c", 0.65);
    for (let j = 0; j <= 60; j += 3)
      path(
        p,
        [surface(-1 + j / 30, v), surface(-1 + j / 30, next)],
        "#fff0d77c",
        0.52,
      );
  }
  for (let i = 0; i < 4; i++) {
    const u = -0.67 + i * 0.4,
      v = 0.42 * Math.sin(i * 1.5),
      [x, y] = surface(u, v);
    path(
      p,
      [
        [x, y],
        [x, y - 14],
      ],
      "#723d56",
      1,
    );
    p.fillStyle = "#ffedcf";
    p.beginPath();
    p.arc(x, y - 15, 2.6, 0, 7);
    p.fill();
  }
}
function drawTrajectory(p, offset) {
  wash(p, ["#131b36", "#333052", "#70536a"]);
  for (let i = 0; i < 102; i++) {
    const x = Math.sin(i * 13.3) * 370,
      y = Math.cos(i * 12.18) * 126;
    p.fillStyle = i % 4 ? "#c9bef357" : "#ffe1cbb5";
    p.fillRect(x, y, i % 5 === 0 ? 1.7 : 1, 1);
  }
  function relief(x, z) {
    return (
      67 +
      z * 0.65 -
      33 *
        Math.exp(-((x - 35) ** 2 / 16000)) *
        (0.6 + 0.4 * Math.cos(z * 0.046 + x * 0.018)) -
      19 * Math.sin(x * 0.023 + z * 0.035) * Math.cos(z * 0.028)
    );
  }
  for (let z = -75; z < 100; z += 4) {
    const line = [];
    for (let x = -400; x <= 400; x += 5) line.push([x, relief(x, z)]);
    path(
      p,
      [...line, [400, 260], [-400, 260]],
      null,
      0,
      `hsl(${248 - z * 0.07} 26% ${21 + z * 0.05}%)`,
    );
    path(p, line, z % 3 === 0 ? "#b19bbdcc" : "#8d82af8a", 0.78);
  }
  const x = 44 + offset * 5,
    y = -42 + offset * 0.9;
  for (const [sx, sz] of [
    [-148, -10],
    [3, 40],
    [156, -22],
  ]) {
    const sy = relief(sx, sz);
    path(
      p,
      [
        [sx, sy],
        [x, y],
      ],
      "#d0b6d17c",
      0.8,
    );
    p.strokeStyle = "#e9bfad";
    p.beginPath();
    p.ellipse(sx, sy, 5, 2.1, 0, 0, 7);
    p.stroke();
  }
  const tail = p.createLinearGradient(x, y, x + 153, y - 67);
  tail.addColorStop(0, "#fff5ce");
  tail.addColorStop(0.17, "#ffa877");
  tail.addColorStop(1, "#d991ac00");
  for (let i = 0; i < 8; i++)
    path(
      p,
      [
        [x, y],
        [x + 62, y - 20 - i * 0.8],
        [x + 158 + i * 3, y - 65 - i],
      ],
      tail,
      i === 1 ? 2.4 : 0.75,
    );
  const glow = p.createRadialGradient(x, y, 0, x, y, 20);
  glow.addColorStop(0, "#ffb27ec9");
  glow.addColorStop(1, "#ffa77000");
  p.fillStyle = glow;
  p.fillRect(x - 20, y - 20, 40, 40);
  p.fillStyle = "#fff4d8";
  p.beginPath();
  p.arc(x, y, 2.6, 0, 7);
  p.fill();
}
function drawPrint(p, offset) {
  wash(p, ["#9ebbaf", "#d3d7bd", "#93b1a8"]);
  const center = 18 + offset * 3;
  function ridges(ink) {
    p.save();
    p.translate(26, 4);
    p.rotate(-0.28);
    p.strokeStyle = ink;
    p.lineWidth = 1.75;
    for (let i = 1; i <= 36; i++) {
      const r = i * 2.7,
        start = i % 6 === 0 ? 0.44 : 0.05;
      p.beginPath();
      for (let k = 0; k <= 126; k++) {
        const t = start + (k * (Math.PI * 2 - 0.26)) / 126;
        const x =
          Math.cos(t) * r * (0.82 - 0.13 * Math.sin(t)) +
          Math.sin(t * 2.2 + i * 0.093) * 3 +
          4 * Math.sin(t + 0.02 * i);
        const y = Math.sin(t) * r * 1.12 + 9 * Math.cos(t * 2 + i * 0.06);
        if (k === 0) p.moveTo(x, y);
        else p.lineTo(x, y);
      }
      p.stroke();
    }
    p.restore();
  }
  ridges("#355650");
  p.save();
  p.beginPath();
  p.rect(center, -90, 85, 115);
  p.clip();
  p.fillStyle = "#193c3a";
  p.fillRect(center, -90, 85, 115);
  p.translate(8, -3);
  ridges("#a2d5bc");
  p.restore();
  p.strokeStyle = "#eaffd7";
  p.lineWidth = 1.6;
  p.strokeRect(center, -90, 85, 115);
  for (const [x, y, sx, sy] of [
    [-82, -93, 1, 1],
    [136, -93, -1, 1],
    [-82, 98, 1, -1],
    [136, 98, -1, -1],
  ]) {
    path(
      p,
      [
        [x, y + sy * 9],
        [x, y],
        [x + sx * 10, y],
      ],
      "#365b53",
      1.4,
    );
  }
}
function drawVault(p, offset) {
  wash(p, ["#242039", "#41364d", "#645167"]);
  p.save();
  p.translate(30, 3);
  p.rotate(-0.24);
  p.transform(1.13, 0, -0.16, 0.79, 0, 0);
  const disc = (r, y, stops) => {
    const metal = p.createLinearGradient(-r, -r, r, r);
    stops.forEach((color, i) =>
      metal.addColorStop(i / (stops.length - 1), color),
    );
    p.fillStyle = metal;
    p.beginPath();
    p.arc(0, y, r, 0, Math.PI * 2);
    p.fill();
  };
  disc(134, 15, ["#161422", "#4f4056", "#1e1b28"]);
  disc(133, 7, ["#c9adc2", "#514356", "#e1b8a1", "#493c50"]);
  disc(126, 4, ["#665469", "#e5c9ba", "#574c62"]);
  disc(122, 0, ["#2e2737", "#584956", "#322937"]);
  p.save();
  p.rotate(offset * 0.035);
  for (let i = 0; i < 100; i++) {
    const a = (i * Math.PI) / 50,
      major = i % 10 === 0;
    path(
      p,
      [
        [Math.sin(a) * (major ? 101 : 109), -Math.cos(a) * (major ? 101 : 109)],
        [Math.sin(a) * 117, -Math.cos(a) * 117],
      ],
      major ? "#ffd6a9" : "#b89bb6",
      major ? 2.2 : 1.1,
    );
    if (major) {
      p.save();
      p.rotate(a);
      p.fillStyle = "#f2d9c8";
      p.font = "9px monospace";
      p.textAlign = "center";
      p.fillText(String(i).padStart(2, "0"), 0, -91);
      p.restore();
    }
  }
  p.restore();
  disc(77, 2, ["#d8b6aa", "#634f60", "#aa8b97"]);
  disc(70, -1, ["#322a38", "#947b83", "#473945"]);
  for (let i = 0; i < 50; i++) {
    const a = (i * Math.PI) / 25;
    path(
      p,
      [
        [64 * Math.sin(a), 64 * Math.cos(a) - 2],
        [68 * Math.sin(a), 68 * Math.cos(a) - 2],
      ],
      "#caa7a5",
      1.2,
    );
  }
  disc(57, -5, ["#f1cba9", "#b3877c", "#f2ceb1", "#92727d"]);
  disc(49, -6, ["#ae827a", "#e9bea4", "#c59485"]);
  // A keyway recessed into the face of the combination dial.
  p.fillStyle = "#40313b";
  p.beginPath();
  p.arc(0, -12, 9, 0, Math.PI * 2);
  p.fill();
  path(
    p,
    [
      [-3, -8],
      [-6, 13],
      [6, 13],
      [3, -8],
    ],
    null,
    0,
    "#40313b",
  );
  p.restore();
}
function poster(surface, offset = 0, resize = true) {
  if (resize) fit(surface);
  const p = surface.getContext("2d"),
    { width: w, height: h } = surface.getBoundingClientRect();
  if (!w || !h) return;
  p.save();
  p.translate(w / 2, h / 2);
  const scale = Math.min(w / 406, h / 238);
  p.scale(scale, scale);
  coverDrawings[Number(surface.dataset.design)](p, offset);
  p.restore();
}
for (const surface of document.querySelectorAll(".project-art")) {
  new ResizeObserver(() => poster(surface)).observe(surface);
  let requested = 0,
    offset = 0;
  function preview(value) {
    offset = value;
    if (!requested)
      requested = requestAnimationFrame(() => {
        requested = 0;
        poster(surface, offset, false);
      });
  }
  surface.onpointermove = (e) => {
    if (e.pointerType === "mouse" && !motion.matches)
      preview((e.offsetX / surface.clientWidth - 0.5) * 2);
  };
  surface.onpointerleave = () => preview(0);
}

const pipelines = {
  Retrieval: [
    "Embed with sentence-transformers",
    "Search FAISS",
    "Retrieve context",
  ],
  "Tabular AutoML": [
    "Ingest tabular data",
    "Route to AutoGluon",
    "Train a model",
  ],
  "LLM fine-tuning": [
    "Ingest a dataset",
    "Validate GPU resources",
    "Fine-tune with Unsloth",
  ],
  Vision: ["Ingest images", "Train with PyTorch", "Run classification"],
};
document.querySelector("#workflow").onchange = (e) => {
  document.querySelector("#stages").replaceChildren(
    ...pipelines[e.target.value].map((stage) => {
      const item = document.createElement("li");
      item.textContent = stage;
      return item;
    }),
  );
};

const dialog = document.querySelector("#palette"),
  query = document.querySelector("#query"),
  results = document.querySelector("#results");
const destinations = [...document.querySelectorAll(".project")].map((el) => [
  el.querySelector("h3").textContent,
  el,
]);
for (const [label, id] of [
  ["Selected work", "work"],
  ["Profile and skills", "profile"],
  ["Experience", "experience"],
  ["Chess and other interests", "elsewhere"],
  ["Contact", "contact"],
]) {
  destinations.push([label, document.getElementById(id)]);
}
function listResults() {
  const matches = destinations.filter(([label]) =>
    label.toLowerCase().includes(query.value.trim().toLowerCase()),
  );
  results.replaceChildren();
  for (const [label, el] of matches) {
    const link = document.createElement("button");
    link.textContent = label;
    link.onclick = () => {
      dialog.close();
      const notes = el.querySelector("details");
      if (el.matches(".project")) notes.open = true;
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "start" });
    };
    results.append(link);
  }
  if (!matches.length)
    results.textContent = "No matches. Try another project or section.";
}
function openMenu() {
  if (document.querySelector("dialog[open]")) return;
  query.value = "";
  listResults();
  dialog.showModal();
  query.focus();
}
document.querySelector("#commands").onclick = openMenu;
document.querySelector("#close-menu").onclick = () => dialog.close();
query.oninput = listResults;
query.onkeydown = (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    results.querySelector("button")?.click();
  }
};
dialog.onkeydown = (e) => {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  const options = [...results.querySelectorAll("button")];
  if (!options.length) return;
  e.preventDefault();
  const current = options.indexOf(document.activeElement);
  const next =
    e.key === "ArrowDown"
      ? current + 1
      : current < 1
        ? options.length - 1
        : current - 1;
  options[next % options.length].focus();
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    dialog.open ? dialog.close() : openMenu();
  }
});
document.querySelector("#commands kbd").textContent = /Mac|iPhone|iPad/.test(
  navigator.platform,
)
  ? "⌘ K"
  : "Ctrl K";
