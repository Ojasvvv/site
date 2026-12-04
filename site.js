// All artwork is drawn locally. The same projection drives the exploded and seated views.
const canvas = document.querySelector("#sculpture");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const pause = document.querySelector("#pause");
const assemble = document.querySelector("#assemble");
let paused = motion.matches;
let visible = true;
let angle = -0.68;
let expansion = 1;
let target = 1;
let pointer = null;
let lastFrame = 0;
let frame = 0;
let width, height, scale;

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
    height * 0.526 + scale * (depth * 0.47 - y * 0.88),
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
// Bake the fine lithography once. Rotation only projects the three package surfaces.
function surfaceTexture(paint) {
  const surface = document.createElement("canvas");
  surface.width = surface.height = 640;
  const pen = surface.getContext("2d");
  pen.scale(5, 5);
  pen.translate(64, 64);
  paint(pen);
  return surface;
}
const substrate = surfaceTexture((p) => {
  p.fillStyle = "#282b36";
  p.fillRect(-64, -64, 128, 128);
  for (let side = 0; side < 4; side++) {
    p.save();
    p.rotate((side * Math.PI) / 2);
    for (let i = 0; i < 38; i++) {
      const x = (i - 18.5) * 2.8,
        d = 26 + (i % 7) * 2.7;
      p.strokeStyle = ["#c9946c", "#706c7c", "#967e6c", "#d0a487"][i % 4];
      p.lineWidth = 0.5;
      p.beginPath();
      p.moveTo(x * 0.52, 13);
      p.lineTo(x * 0.52, d);
      p.lineTo(x, d + Math.abs(x) * 0.23);
      p.lineTo(x, 57);
      p.stroke();
      p.fillStyle = "#d8b189";
      p.fillRect(x - 0.65, 56, 1.3, 5.5);
      p.fillStyle = "#524457";
      p.fillRect(x - 0.35, d - 1, 0.7, 2);
    }
    p.fillStyle = "#14151d";
    p.fillRect(-19, 41, 38, 6);
    for (let i = -17; i <= 17; i += 2) {
      p.fillStyle = "#a99384";
      p.fillRect(i, 40, 1, 2);
      p.fillRect(i, 46, 1, 2);
    }
    for (const x of [-55, 55]) {
      p.strokeStyle = "#c8ab85";
      p.lineWidth = 1.2;
      p.beginPath();
      p.arc(x, 54, 3.1, 0, Math.PI * 2);
      p.stroke();
    }
    p.restore();
  }
});
const socket = surfaceTexture((p) => {
  p.fillStyle = "#a68e7d";
  p.fillRect(-64, -64, 128, 128);
  p.fillStyle = "#30303a";
  p.fillRect(-58, -58, 116, 116);
  for (let row = -13; row <= 13; row++)
    for (let column = -13; column <= 13; column++) {
      if (Math.abs(row) < 4 && Math.abs(column) < 5) continue;
      const x = column * 4.15,
        y = row * 4.15;
      p.fillStyle = "#181720";
      p.fillRect(x - 1.2, y - 1.1, 2.6, 2.6);
      p.fillStyle = (column + row) % 6 === 0 ? "#ffe0aa" : "#c9aa86";
      p.fillRect(x - 0.8, y - 1, 1.5, 1.2);
    }
  p.strokeStyle = "#ab8a70";
  p.lineWidth = 0.7;
  p.strokeRect(-19, -14, 38, 28);
  for (let i = -2; i <= 2; i++) {
    p.fillStyle = "#ab9b94";
    p.fillRect(i * 6 - 1.5, -7, 3, 14);
  }
});
const silicon = surfaceTexture((p) => {
  p.fillStyle = "#2d2b3b";
  p.fillRect(-64, -64, 128, 128);
  for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) {
      const x = -58 + k * 29.5,
        y = -57 + r * 29;
      const color = p.createLinearGradient(x, y, x + 24, y + 26);
      color.addColorStop(
        0,
        ["#b38cbc", "#aa9c8a", "#c58c81", "#89a2af"][(k + r) % 4],
      );
      color.addColorStop(0.48, "#594959");
      color.addColorStop(1, "#bcada0");
      p.fillStyle = color;
      p.fillRect(x, y, 27, 26.7);
      p.strokeStyle = "#302b38";
      p.lineWidth = 0.35;
      for (let j = 2; j < 26; j += 1.55) {
        p.beginPath();
        p.moveTo(x + j, y + 1);
        p.lineTo(x + j, y + 18);
        p.lineTo(x + j - 1, y + 21);
        p.stroke();
      }
      p.fillStyle = "#3b3744";
      p.fillRect(x + 1, y + 20, 10, 5);
      p.fillStyle = "#e0aea6";
      for (let j = 0; j < 6; j++) p.fillRect(x + 13 + j * 2, y + 21, 1, 4);
    }
  p.strokeStyle = "#c1a4aa";
  p.lineWidth = 0.7;
  p.strokeRect(-60, -60, 120, 120);
});
const cap = surfaceTexture((p) => {
  const metal = p.createLinearGradient(-64, -52, 64, 40);
  for (const [stop, color] of [
    [0, "#774946"],
    [0.16, "#e6ad86"],
    [0.3, "#ffdab3"],
    [0.5, "#ad7565"],
    [0.74, "#ecb794"],
    [1, "#975e50"],
  ])
    metal.addColorStop(stop, color);
  p.fillStyle = metal;
  p.fillRect(-64, -64, 128, 128);
  for (let i = 0; i < 520; i++) {
    p.fillStyle = i % 3 ? "#fff4dd12" : "#2412191a";
    p.fillRect(-64 + ((i * 17) % 21), i * 0.25 - 65, 85 + ((i * 19) % 44), 0.1);
  }
  // Exposed ceramic, cooling channels and a machined copper rim.
  p.fillStyle = "#463d42";
  p.beginPath();
  p.roundRect(-51, -49, 99, 99, 5);
  p.fill();
  const graphite = p.createLinearGradient(-50, -48, 50, 50);
  graphite.addColorStop(0, "#5d555d");
  graphite.addColorStop(0.5, "#29272f");
  graphite.addColorStop(1, "#40393e");
  p.fillStyle = graphite;
  p.fillRect(-46, -44, 86, 88);
  for (let i = 0; i < 7; i++) {
    const x = 9 + i * 4.7;
    p.fillStyle = "#0e1016";
    p.fillRect(x, -43, 2.9, 86);
    p.fillStyle = "#b69380";
    p.fillRect(x, -43, 0.8, 86);
  }
  p.fillStyle = "#ffd7af";
  p.font = "bold 22px monospace";
  p.fillText("</>", -42, 0);
  p.font = "bold 5.1px monospace";
  p.fillText("OJASV", -41, 15);
  p.font = "4px monospace";
  p.fillText("COMPUTE CORE", -41, 22);
  for (let i = 0; i < 22; i++) {
    p.fillStyle = "#ae9286";
    p.fillRect(-41 + i * 1.65, 31, 0.4 + (i % 3) * 0.26, 5);
  }
  for (const x of [-55, 55])
    for (const y of [-55, 55]) {
      p.fillStyle = "#392e33";
      p.beginPath();
      p.arc(x, y, 2.4, 0, Math.PI * 2);
      p.fill();
      p.strokeStyle = "#d8bba3";
      p.lineWidth = 0.65;
      p.beginPath();
      p.moveTo(x - 1.2, y + 1);
      p.lineTo(x + 1.2, y - 1);
      p.stroke();
    }
});
function packageLayer(y, size, thickness, cut, colors, texture) {
  const a = size / 2,
    b = a - cut;
  const vertices = [
    [-b, -a],
    [b, -a],
    [a, -b],
    [a, b],
    [b, a],
    [-b, a],
    [-a, b],
    [-a, -b],
  ];
  const top = vertices.map(([x, z]) => project(x, z, y));
  const base = vertices.map(([x, z]) => project(x, z, y - thickness));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    if (top[j][0] >= top[i][0]) continue;
    const brightness =
      (top[i][1] - top[j][1]) /
      Math.max(1, Math.hypot(top[i][0] - top[j][0], top[i][1] - top[j][1]));
    polygon(
      [base[i], base[j], top[j], top[i]],
      colors[brightness > 0.12 ? 1 : brightness < -0.12 ? 2 : 0],
    );
  }
  ctx.save();
  polygon(top, colors[0], colors[3]);
  ctx.clip();
  if (texture) onTop(0, 0, y, () => ctx.drawImage(texture, -a, -a, size, size));
  ctx.restore();
}
function render() {
  ctx.clearRect(0, 0, width, height);
  const board = -22 - 17 * expansion,
    die = board + 7 + 38 * expansion,
    lid = die + 12 + 34 * expansion;
  onTop(0, 0, board - 9, () => {
    const shadow = ctx.createRadialGradient(0, 0, 18, 0, 0, 108);
    shadow.addColorStop(0, "#05050bba");
    shadow.addColorStop(1, "#09081100");
    ctx.fillStyle = shadow;
    ctx.fillRect(-108, -108, 216, 216);
    ctx.lineWidth = 0.4;
    ctx.strokeStyle = "#bfabc033";
    for (let n = -82; n <= 82; n += 8) {
      ctx.beginPath();
      ctx.moveTo(n, -82);
      ctx.lineTo(n, 82);
      ctx.moveTo(-82, n);
      ctx.lineTo(82, n);
      ctx.stroke();
    }
  });
  packageLayer(
    board,
    133,
    5,
    6,
    ["#4c4751", "#665762", "#282530", "#b6a1a5"],
    substrate,
  );
  packageLayer(
    board + 2,
    82,
    2,
    4,
    ["#6e5b59", "#baa18e", "#594751", "#edc0a4"],
    socket,
  );
  if (expansion > 0.04) {
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = "#ffd5af6e";
    ctx.lineWidth = 0.75;
    for (const x of [-39, 39])
      for (const z of [-39, 39]) {
        ctx.beginPath();
        ctx.moveTo(...project(x, z, board + 2));
        ctx.lineTo(...project(x, z, lid - 5));
        ctx.stroke();
      }
    ctx.setLineDash([]);
  }
  packageLayer(die - 3, 97, 2, 5, ["#b9926c", "#957452", "#625443", "#f0d095"]);
  packageLayer(
    die,
    98,
    3,
    5,
    ["#635f6b", "#847581", "#3e3548", "#d0b2ba"],
    silicon,
  );
  packageLayer(lid - 5, 94, 5, 9, ["#39333b", "#544850", "#28232c", "#988491"]);
  packageLayer(
    lid,
    99,
    5,
    9,
    ["#ba826d", "#cf967a", "#86584f", "#ffd2b5"],
    cap,
  );
}
function tick(time) {
  frame = 0;
  if (!visible || document.hidden) return;
  const dt = Math.min((time - lastFrame) / 1000, 0.05);
  if (time - lastFrame >= 32) {
    if (!paused && !pointer) angle += dt * 0.115;
    expansion +=
      (target - expansion) * (motion.matches ? 1 : Math.min(1, dt * 7));
    if (Math.abs(target - expansion) < 0.002) expansion = target;
    render();
    lastFrame = time;
  }
  if (!paused || target !== expansion) wake();
}
function wake() {
  if (!frame && visible && !document.hidden)
    frame = requestAnimationFrame(tick);
}
function syncPause() {
  pause.textContent = paused ? "Play" : "Pause";
  pause.setAttribute("aria-pressed", String(paused));
  wake();
}
pause.onclick = () => {
  paused = !paused;
  syncPause();
};
assemble.onclick = () => {
  target = 1 - target;
  assemble.textContent = target ? "Assemble" : "Explode";
  assemble.setAttribute("aria-pressed", String(!target));
  wake();
};
motion.addEventListener("change", () => {
  paused = motion.matches;
  syncPause();
});
canvas.onpointerdown = (e) => {
  pointer = { x: e.clientX, id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (pointer && e.pointerId === pointer.id) {
    angle += (e.clientX - pointer.x) * 0.012;
    pointer.x = e.clientX;
    render();
  }
};
canvas.onlostpointercapture = () => {
  pointer = null;
};
canvas.onkeydown = (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    angle += e.key === "ArrowLeft" ? -0.14 : 0.14;
    render();
  }
};
new ResizeObserver(() => {
  ({ width, height } = fit(canvas));
  scale = Math.min(width / 215, height / 198);
  render();
  wake();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  wake();
}).observe(canvas);
document.addEventListener("visibilitychange", wake);
syncPause();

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
