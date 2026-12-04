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

// Project covers: a training tensor, reconstructed flight path, scan and reserve ledger.
function poster(surface) {
  const { width: w, height: h } = fit(surface),
    c = surface.getContext("2d");
  const design = Number(surface.dataset.design);
  const backgrounds = ["#cf865e", "#83729e", "#7c9d96", "#9086b0"];
  const inks = ["#492b34", "#30283f", "#243d3b", "#392c46"];
  c.fillStyle = backgrounds[design];
  c.fillRect(0, 0, w, h);
  const unit = Math.max(w / 580, h / 250);
  c.translate(w * 0.52, h * 0.52);
  c.scale(unit, unit);
  c.fillStyle = inks[design];
  c.globalAlpha = 0.28;
  for (let x = -400; x < 400; x += 9)
    for (let y = -180; y < 180; y += 9) c.fillRect(x, y, 1, 1);
  c.globalAlpha = 1;
  if (design === 0) {
    for (let i = 0; i < 24; i++) {
      const y = 62 - i * 4.3;
      c.beginPath();
      for (let j = 0; j <= 170; j++) {
        const t = (j * Math.PI) / 85;
        const x = Math.cos(t) * (115 + 20 * Math.cos(t * 3 + i * 0.13));
        const z = Math.sin(t) * (43 + 15 * Math.cos(t * 3 + i * 0.13));
        if (j === 0) c.moveTo(x, y + z);
        else c.lineTo(x, y + z);
      }
      c.fillStyle = i % 4 === 0 ? "#e5a682" : "#b67259";
      c.fill();
      c.strokeStyle = inks[0];
      c.lineWidth = 1.7;
      c.stroke();
    }
  } else if (design === 1) {
    c.save();
    c.rotate(-0.22);
    for (let i = 0; i < 19; i++) {
      c.strokeStyle = i === 10 ? "#ffce9d" : inks[1];
      c.lineWidth = i === 10 ? 3 : 1;
      c.beginPath();
      c.ellipse(0, 65, 130 + i * 4, 45 + i * 4, 0.15, 2.8, 6.2);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const x = -130 + i * 42;
      c.beginPath();
      c.moveTo(x, 92);
      c.lineTo(72, -74);
      c.strokeStyle = "#e5d2dc";
      c.lineWidth = 0.8;
      c.stroke();
    }
    c.fillStyle = "#ffe3b4";
    c.beginPath();
    c.arc(72, -74, 5, 0, 7);
    c.fill();
    c.restore();
  } else if (design === 2) {
    for (let i = 0; i < 48; i++) {
      c.beginPath();
      for (let j = -110; j <= 110; j += 2) {
        const y =
          i * 3.1 -
          74 +
          Math.sin(j * 0.027 + i * 0.085) * 18 * Math.exp((-j * j) / 14000);
        if (j === -110) c.moveTo(j, y);
        else c.lineTo(j, y);
      }
      c.strokeStyle = inks[2];
      c.stroke();
    }
    c.strokeStyle = "#ffd7b7";
    c.lineWidth = 2;
    c.strokeRect(-52, -50, 85, 87);
  } else {
    const tile = (x, y) => {
      for (const [points, color] of [
        [
          [
            [0, -20],
            [32, -4],
            [0, 13],
            [-32, -4],
          ],
          "#d9c7da",
        ],
        [
          [
            [-32, -4],
            [0, 13],
            [0, 40],
            [-32, 23],
          ],
          "#755f82",
        ],
        [
          [
            [0, 13],
            [32, -4],
            [32, 23],
            [0, 40],
          ],
          "#43374e",
        ],
      ]) {
        c.beginPath();
        points.forEach(([a, b], i) =>
          i ? c.lineTo(x + a, y + b) : c.moveTo(x + a, y + b),
        );
        c.closePath();
        c.fillStyle = color;
        c.fill();
        c.strokeStyle = "#49384e";
        c.stroke();
      }
    };
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 4; x++) tile((x - y) * 33 - 16, (x + y) * 17 - 65);
    tile(16, -76);
  }
}
for (const surface of document.querySelectorAll(".project-art"))
  new ResizeObserver(() => poster(surface)).observe(surface);

const board = document.querySelector("#board"),
  statusText = document.querySelector("#chess-status");
let knight = [1, 0],
  moves = 0;
const squareName = (x, y) => String.fromCharCode(97 + x) + (y + 1);
function drawBoard() {
  board.replaceChildren();
  const finished = knight[0] === 4 && knight[1] === 3;
  for (let y = 7; y >= 0; y--)
    for (let x = 0; x < 8; x++) {
      const sq = document.createElement("button"),
        here = x === knight[0] && y === knight[1],
        goal = x === 4 && y === 3;
      const legal =
        !finished && Math.abs((x - knight[0]) * (y - knight[1])) === 2;
      const name = squareName(x, y);
      sq.className = [
        "square",
        (x + y) % 2 ? "" : "dark",
        legal ? "move" : "",
        goal ? "goal" : "",
      ].join(" ");
      sq.disabled = !legal;
      sq.textContent = here ? "♞" : "";
      sq.setAttribute(
        "aria-label",
        name +
          (here ? ", knight" : "") +
          (goal ? ", target" : "") +
          (legal ? ", move here" : ""),
      );
      if (here || goal) {
        const label = document.createElement("small");
        label.textContent = name;
        sq.append(label);
      }
      sq.onclick = () => {
        knight = [x, y];
        moves++;
        drawBoard();
        statusText.textContent = goal
          ? "Reached e4 in " +
            moves +
            (moves === 2
              ? " moves. Nicely played!"
              : " moves. Try the two-move route.")
          : "Knight on " + name + ". Choose your next square.";
        (
          board.querySelector(".move") || document.querySelector("#reset")
        ).focus({ preventScroll: true });
      };
      board.append(sq);
    }
}
document.querySelector("#reset").onclick = () => {
  knight = [1, 0];
  moves = 0;
  drawBoard();
  statusText.textContent = "White to move. Choose a highlighted square.";
};
drawBoard();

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
