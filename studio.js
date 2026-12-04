for (const close of document.querySelectorAll("[data-close]"))
  close.addEventListener("click", () => close.closest("dialog").close());

const prints = [...document.querySelectorAll(".print")];
const viewer = document.querySelector("#viewer");
let photo = 0;
function showPhoto(index) {
  photo = (index + prints.length) % prints.length;
  const print = prints[photo],
    source = print.querySelector("img");
  const large = document.querySelector("#photo-large");
  large.src = source.dataset.full;
  large.alt = source.alt;
  document.querySelector("#photo-title").textContent =
    print.querySelector("h3").textContent;
  document.querySelector("#photo-story").textContent =
    print.querySelector("p").textContent;
  document
    .querySelector("#photo-credit")
    .replaceChildren(print.querySelector(".credit").cloneNode(true));
}
prints.forEach(
  (print, index) =>
    (print.querySelector("button").onclick = () => {
      showPhoto(index);
      viewer.showModal();
    }),
);
document.querySelector("#prev-photo").onclick = () => showPhoto(photo - 1);
document.querySelector("#next-photo").onclick = () => showPhoto(photo + 1);
viewer.onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    showPhoto(photo + (e.key === "ArrowRight" ? 1 : -1));
  }
};

const lab = document.querySelector("#lab"),
  plot = document.querySelector("#lab-plot");
const slider = document.querySelector("#lab-value"),
  readout = document.querySelector("#lab-readout");
const brush = plot.getContext("2d");
const gold = "#ffaf7e",
  lilac = "#c4a1f0",
  mint = "#93d7c0";
function line(points, color, weight = 2) {
  brush.beginPath();
  points.forEach(([x, y], i) => (i ? brush.lineTo(x, y) : brush.moveTo(x, y)));
  brush.strokeStyle = color;
  brush.lineWidth = weight;
  brush.stroke();
}
function dot(x, y, r, color) {
  brush.fillStyle = color;
  brush.beginPath();
  brush.arc(x, y, r, 0, 2 * Math.PI);
  brush.fill();
}
function caption(text, x, y, color = "#cbbfd2") {
  brush.fillStyle = color;
  brush.font = "11px monospace";
  brush.fillText(text, x, y);
}
function training(steps, w, h) {
  const data = Array.from({ length: 32 }, (_, i) => {
    const x = i / 31;
    return [x, 0.15 + 0.66 * x + 0.08 * Math.sin(i * 2.2)];
  });
  let slope = 0,
    intercept = 0;
  for (let n = 0; n < steps; n++) {
    let dx = 0,
      dy = 0;
    for (const [x, y] of data) {
      const error = slope * x + intercept - y;
      dx += error * x;
      dy += error;
    }
    slope -= (0.65 * dx) / data.length;
    intercept -= (0.65 * dy) / data.length;
  }
  const pos = (x, y) => [26 + x * (w - 52), h - 30 - y * (h - 65)];
  for (const [x, y] of data) dot(...pos(x, y), 3.5, lilac);
  line([pos(0, intercept), pos(1, intercept + slope)], gold, 3);
  caption("SAMPLE  /  32 OBSERVATIONS", 18, 22);
  const mse =
    data.reduce((acc, [x, y]) => acc + (slope * x + intercept - y) ** 2, 0) /
    data.length;
  return steps + " training steps · mean squared error " + mse.toFixed(4);
}
function flight(time, w, h) {
  const path = (t) => [
    w * (0.12 + 0.75 * t),
    h * (0.17 + 0.46 * t + 0.09 * t * t),
  ];
  const trace = Array.from({ length: 51 }, (_, i) => path(i / 50));
  line(trace, "#6b597c", 1.5);
  const point = path(time / 100);
  line(
    Array.from({ length: 31 }, (_, i) => path(((time / 100) * i) / 30)),
    gold,
    3,
  );
  for (const [i, p] of [
    [1, 0.19],
    [2, 0.82],
  ]) {
    const x = w * p;
    line([[x, h * 0.87], point], lilac, 1);
    dot(x, h * 0.87, 4, lilac);
    caption("Station " + i, x - 25, h * 0.87 + 18);
  }
  dot(...point, 6, "#ffe3b2");
  caption("SIMULATED FLIGHT", 18, 22);
  return "Time " + (time / 10).toFixed(1) + " s · two simultaneous sight lines";
}
function comparePixels(edits, w, h) {
  const cols = 28,
    rows = 22,
    side = Math.min((w - 65) / 2 / cols, (h - 68) / rows);
  const offset = (w - (cols * side * 2 + 22)) / 2;
  for (let panel = 0; panel < 2; panel++) {
    const left = offset + panel * (cols * side + 22);
    caption(panel ? "Compared sample" : "Reference", left, 22);
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const wave = Math.cos(
          Math.hypot((col - 13) * 1.2, row - 11) * 2 +
            Math.sin(row * 0.4) * 1.5,
        );
        const changed =
          panel &&
          (13 * row + 7 * col) % 61 < edits &&
          col >= 10 &&
          col < 20 &&
          row >= 6 &&
          row < 16;
        brush.fillStyle = changed ? gold : wave > 0 ? mint : "#3f5e58";
        brush.fillRect(
          left + col * side,
          38 + row * side,
          side + 0.2,
          side + 0.2,
        );
      }
  }
  let count = 0;
  for (let r = 6; r < 16; r++)
    for (let c = 10; c < 20; c++) if ((13 * r + 7 * c) % 61 < edits) count++;
  return (
    count +
    " of " +
    cols * rows +
    " pixels differ · " +
    (count ? "change detected" : "exact match")
  );
}
function reserves(amount, w, h) {
  const maximum = 150,
    left = 24,
    barWidth = w - 48;
  for (const [i, label, value, color] of [
    [0, "Liabilities", 100, lilac],
    [1, "Reserves", amount, amount >= 100 ? mint : gold],
  ]) {
    const y = h * 0.24 + i * h * 0.39;
    caption(label + " / " + value + " units", left, y - 9);
    brush.fillStyle = "#352d3e";
    brush.fillRect(left, y, barWidth, 22);
    brush.fillStyle = color;
    brush.fillRect(left, y, (barWidth * value) / maximum, 22);
  }
  const threshold = left + (barWidth * 100) / maximum;
  line(
    [
      [threshold, h * 0.14],
      [threshold, h * 0.83],
    ],
    "#f0e4dc",
    1,
  );
  return (
    amount +
    "% coverage · " +
    (amount === 100
      ? "fully covered"
      : amount > 100
        ? amount - 100 + " units of surplus"
        : 100 - amount + " units short")
  );
}
const experiments = [
  [
    "Fit a model",
    "Train a line on 32 synthetic observations. Step through gradient descent and watch the prediction error change.",
    "Training steps",
    0,
    100,
    0,
    training,
  ],
  [
    "Trace a flight",
    "Scrub through a simulated ten-second meteor flight. Each station follows the same point from a different angle.",
    "Flight time",
    0,
    100,
    38,
    flight,
  ],
  [
    "Check a fingerprint",
    "Change part of a reference pattern. The comparison highlights each altered pixel in copper.",
    "Edit strength",
    0,
    61,
    12,
    comparePixels,
  ],
  [
    "Test reserve coverage",
    "Move the reserves against 100 units of liabilities in this sample ledger. The white mark is full coverage.",
    "Reserve units",
    0,
    150,
    115,
    reserves,
  ],
];
let activeExperiment = 0;
function paintLab() {
  if (!lab.open) return;
  const { width: w, height: h } = plot.getBoundingClientRect();
  if (w < 1 || h < 1) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  plot.width = Math.round(w * ratio);
  plot.height = Math.round(h * ratio);
  brush.setTransform(ratio, 0, 0, ratio, 0, 0);
  for (let x = 8; x < w; x += 14)
    for (let y = 8; y < h; y += 14) {
      brush.fillStyle = "#433a4b";
      brush.fillRect(x, y, 1, 1);
    }
  readout.value = experiments[activeExperiment][6](Number(slider.value), w, h);
  plot.setAttribute(
    "aria-label",
    experiments[activeExperiment][0] + ". " + readout.value,
  );
}
for (const trigger of document.querySelectorAll("[data-lab]"))
  trigger.onclick = () => {
    activeExperiment = Number(trigger.dataset.lab);
    const [title, desc, label, min, max, value] = experiments[activeExperiment];
    document.querySelector("#lab-title").textContent = title;
    document.querySelector("#lab-desc").textContent = desc;
    document.querySelector("#lab-label").textContent = label;
    slider.min = min;
    slider.max = max;
    slider.value = value;
    lab.showModal();
    paintLab();
  };
slider.oninput = paintLab;
new ResizeObserver(paintLab).observe(plot);
