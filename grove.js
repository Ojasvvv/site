// A little world in a 576 × 336 coordinate system. Each scenery plane is
// painted once at native pixel resolution. Water samples the current sky.
function makeGrove(surface, reduced, onGift) {
  const W = 576,
    H = 336,
    shore = 266,
    tau = Math.PI * 2,
    { sin, cos, round, floor, abs, max, min } = Math;
  const layer = (w = W, h = H) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d");
  };
  const front = surface.getContext("2d", { alpha: false }),
    land = layer(),
    distant = layer(),
    pinebank = layer(),
    horizon = layer(),
    clouds = layer(),
    foreground = layer(),
    lake = layer(W, H - shore);
  let g,
    seed = 73,
    mode = 0,
    t = 0,
    shift = 0,
    bob = 0,
    mouse = 0,
    tilt = 0,
    pitch = 0,
    vy = 0,
    hit = 0,
    light = true;
  let live = true,
    frame = 0,
    last = 0,
    wind = 0,
    nextStar = 0;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rand = (a, b) => floor(a + r() * (b - a + 1)),
    pick = (a) => a[rand(0, a.length - 1)];
  function box(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  const dot = (x, y, c) => box(x, y, 1, 1, c);
  function line(x, y, a, b, c, s = 1) {
    let n = max(1, round(max(abs(a - x), abs(b - y))));
    g.fillStyle = c;
    for (let i = 0; i <= n; i++)
      g.fillRect(
        round(x + ((a - x) * i) / n),
        round(y + ((b - y) * i) / n),
        s,
        s,
      );
  }
  function disk(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      const dx = round(w * Math.sqrt(max(0, 1 - (j * j) / (h * h + 0.1))));
      box(x - dx, y + j, dx * 2 + 1, 1, c);
    }
  }
  function glow(x, y, size, color, power = 1) {
    g.save();
    g.globalCompositeOperation = "screen";
    g.globalAlpha *= power;
    const grad = g.createRadialGradient(x, y, 0, x, y, size);
    grad.addColorStop(0, color);
    grad.addColorStop(0.35, color + "67");
    grad.addColorStop(1, color + "00");
    box(x - size, y - size, size * 2, size * 2, grad);
    g.restore();
  }
  function star(x, y, c, s = 2) {
    box(x - s, y, s * 2 + 1, 1, c);
    box(x, y - s, 1, s * 2 + 1, c);
    if (s >= 3) box(x - 1, y - 1, 3, 3, c);
  }
  const dark = "#071923",
    deep = "#0a2228",
    wood = "#4c3030",
    gold = "#ffbc52",
    yellow = "#fff0aa";
  const needles = [
    "#06191e",
    "#0b3031",
    "#124746",
    "#1b6658",
    "#369363",
    "#77c877",
    "#b4e27a",
  ];
  function fir(x, y, h, p = needles) {
    const w = h * 0.245;
    box(x - h * 0.016, y - h, max(1, h * 0.037), h + 2, p[0]);
    for (let j = h * 0.9; j > 1; j -= max(1, rand(5, 9) * h * 0.012)) {
      const reach = (0.056 + (0.96 * j) / h) * w * (0.64 + r() * 0.42);
      const light = rand(0, 1);
      for (let side of [-1, 1]) {
        const l = reach * (0.68 + r() * 0.4);
        for (let d = 0; d <= l; d++) {
          const f = d / l,
            u = round(x + side * d),
            v = y - h + j + f * l * 0.52 + sin(f * 3) * l * 0.08;
          const v1 = round(v - max(0, (1 - f) * w * 0.41) - rand(0, 2));
          const n = round(max(1, (1 - f) * w * 0.7 + rand(0, 3)));
          box(u, v1, 1, n, p[0]);
          box(u, v1, 1, n * 0.62, p[min(1 + light, p.length - 1)]);
          if (r() > 0.3)
            box(
              u,
              v1,
              1,
              rand(1, 3),
              p[min((side < 0 ? 2 : 3) + light, p.length - 1)],
            );
          if (r() < 0.34)
            dot(u, v1 - 1, p[min(side > 0 ? 5 : 3, p.length - 1)]);
        }
      }
    }
    line(x, y - h - 2, x, y - h + 4, p[min(3, p.length - 1)]);
  }
  function sky() {
    seed = 67;
    g = horizon;
    const fade = g.createLinearGradient(0, 0, 0, shore);
    const colors = mode
      ? ["#171a35", "#392948", "#aa4d5a", "#fd9060", "#ffe09a"]
      : ["#061923", "#092c36", "#12515a", "#268579", "#91d9a4"];
    colors.forEach((c, i) => fade.addColorStop([0, 0.28, 0.61, 0.83, 1][i], c));
    box(0, 0, W, H, fade);
    glow(464, 192, 178, mode ? "#ff7335" : "#38c786", 0.4);
    for (let i = 0; i < 8500; i++)
      dot(rand(0, W), rand(0, shore), r() < 0.5 ? "#ffffff08" : "#0000000a");
    g = clouds;
    g.clearRect(0, 0, W, H);
    // Clouds grow out of connected piles of horizontal, square-edged bands.
    const shades = mode
      ? ["#622f4e", "#8d4358", "#c96457", "#f79865"]
      : ["#124650", "#16585c", "#1e706c", "#42927a"];
    for (const [x, y, w, h] of [
      [243, 111, 67, 10],
      [553, 110, 63, 19],
      [345, 69, 53, 7],
      [464, 143, 74, 14],
      [292, 156, 75, 11],
      [496, 173, 87, 16],
      [170, 177, 90, 12],
      [547, 91, 35, 7],
      [442, 96, 30, 4],
    ]) {
      g.globalAlpha = y > 125 ? 0.78 : 0.57;
      for (let j = 0; j < 25; j++) {
        const dx = rand(-w, w),
          hh = round((1 - abs(dx) / w) * h * r()) + 1;
        for (let i = 0; i <= hh; i += 2) {
          const l = rand(5, 16) + round(w * 0.22 * (1 - i / hh));
          box(
            x + dx - l,
            y - i,
            l * 2,
            2,
            shades[i >= hh - 1 ? 2 : i < hh * 0.4 ? 0 : 1],
          );
        }
      }
      for (let j = 0; j < 13; j++)
        box(
          x + rand(-w, w),
          y + rand(-2, 5),
          rand(4, 35),
          1,
          shades[rand(1, 3)],
        );
      g.globalAlpha = 1;
    }
    g = distant;
    g.clearRect(0, 0, W, H);
    const ranges = mode
      ? ["#c16b65", "#854357", "#552f48", "#2e253c"]
      : ["#368b78", "#206969", "#124954", "#0c343f"];
    for (let j = 0; j < 4; j++) {
      let ridge = 0;
      for (let x = 0; x < W; x++) {
        ridge = ridge * 0.93 + r() * 3 - 1.5;
        const a =
          0.45 +
          0.3 * sin(x * 0.032 + 9 * j) +
          0.12 * cos(x * 0.092 - j * 5) +
          0.1 * sin(x * 0.135 + j);
        const y = round(
          222 + 11 * j - a * (51 - j * 9) + ridge + sin(0.013 * x + j) * 16,
        );
        box(x, y, 1, shore - y, ranges[j]);
        if (j < 2 && r() < 0.65) box(x, y + 1, 1, rand(1, 9), "#ffeaba12");
        if (j >= 2 && r() < 0.57)
          fir(x, y + 1, rand(3, 9 + j * 2), [ranges[j]]);
      }
      for (let i = 0; i < 40; i++)
        box(rand(100, W), rand(207, 248), rand(10, 77), 1, "#85d5b319");
    }
    g = pinebank;
    g.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x++) {
      const d = min(1, abs(414 - x) / 176),
        y = shore - round((9 + sin(x * 0.06) * 6 + 28 * d) * d) - 3;
      box(x, y, 1, shore - y, deep);
      if (r() < 0.36)
        fir(x, y + 1, rand(6, 13 + round(d * 27)), [
          "#092730",
          "#0a2c33",
          "#0e343a",
          "#114142",
        ]);
    }
    // Tiny settlements on the far bank.
    for (const x of [294, 313, 326, 482, 503, 515, 545]) {
      for (let i = 0; i < 11; i++) {
        let u = x + rand(-8, 8),
          v = rand(251, 263);
        dot(u, v, pick(["#e69354", "#ffdc88", "#67d497"]));
        if (i === 0) glow(u, v, 4, "#ffad40", 0.62);
      }
    }
    g = foreground;
    g.clearRect(0, 0, W, H);
    for (const [x, y, h] of [
      [4, 317, 113],
      [49, 311, 40],
      [552, 328, 58],
      [573, 321, 107],
      [532, 333, 48],
      [33, 329, 52],
      [13, 330, 71],
      [564, 348, 90],
    ]) {
      fir(x, y, h, ["#05151b", "#061b20", "#071c22", "#092427", "#103537"]);
    }
    for (let i = 0; i < W; i++) {
      const v =
        332 -
        30 * Math.pow(abs(i - 288) / 288, 3) +
        5 * sin(i * 0.03) +
        r() * 4;
      box(i, v, 1, 40, "#041217");
      for (let j = 0; j < 2; j++)
        line(
          i,
          v + 2,
          i + rand(-4, 3),
          v - rand(1, 10),
          pick(["#041217", "#082126", "#0c2a2c"]),
        );
    }
  }
  // The rock has several faces. Draw from back to front, then grow moss over it.
  function rock() {
    const colors = [
      "#071922",
      "#0c242b",
      "#133338",
      "#1c4140",
      "#265551",
      "#386352",
    ];
    for (let x = 305; x <= 527; x++) {
      const f = abs(x - 416) / 111;
      const coarse = floor(x / 9) * 9;
      const bottom =
        218 +
        (1 - f) * 28 +
        sin(coarse * 0.19) * 7 +
        sin(coarse * 0.57) * 4 +
        rand(0, 3) -
        f * 14;
      const y = 206 + round(sin(0.075 * x) * 3);
      box(x, y, 1, bottom - y, colors[0]);
      for (let j = 0; j < 3; j++) {
        const c = round(2 + sin(coarse * 13 + j) * 1.2);
        const offset = round((1 - f) * 10) * (2 - j);
        box(
          x,
          y + offset,
          1,
          (bottom - y - offset) * (0.9 - 0.12 * j),
          colors[c],
        );
        if (x % 9 < 2)
          box(
            x,
            y + offset,
            1,
            (bottom - y - offset) * (0.68 - 0.08 * j),
            colors[c + 1],
          );
      }
      if (r() < 0.2) box(x, bottom, rand(1, 3), rand(1, 7), "#091e24");
    }
    for (let i = 0; i < 350; i++) {
      const x = rand(312, 520),
        y = rand(209, 224 + round((1 - abs(x - 416) / 110) * 14));
      box(x, y, rand(1, 5), rand(1, 4), pick(colors.slice(0, 4)));
    }
    for (let j = 0; j < 23; j++) {
      const x = rand(310, 515),
        l = rand(7, 34);
      for (let i = 0; i < l; i++) {
        const xx = x + round(sin(i * 0.23) * 1.5);
        box(xx, 212 + i, 1, 1, needles[2]);
        if (r() < 0.56)
          box(xx + rand(-1, 1), 212 + i, rand(1, 3), 2, needles[rand(1, 4)]);
      }
    }
    disk(416, 207, 112, 10, "#183d31");
    for (let x = 305; x <= 526; x++) {
      const y = 203 + 3 * sin(x * 0.057) + 2 * sin(x * 0.12);
      const h = rand(4, 10);
      box(x, y, 1, h + 3, needles[rand(1, 3)]);
      box(x, y, 1, h - 1, needles[rand(3, 4)]);
      box(x, y - rand(0, 2), 1, rand(2, 4), needles[rand(4, 6)]);
    }
  }
  function bush(x, y, w, h) {
    for (let j = 0; j < 10; j++) {
      const a = x + rand(-w, w),
        b = y - rand(0, h);
      disk(a, b, rand(3, 6), 3, needles[rand(1, 3)]);
      for (let q = 0; q < 13; q++)
        box(
          a + rand(-4, 4),
          b + rand(-3, 0),
          rand(1, 3),
          1,
          needles[rand(2, 5)],
        );
    }
  }
  const lamps = [];
  function wire(x, y, X, Y, d) {
    for (let i = x; i <= X; i++) {
      const k = (i - x) / (X - x),
        v = round(y + (Y - y) * k + d * 4 * k * (1 - k));
      dot(i, v, "#161f21");
      if ((i - x) % 8 === 4) {
        box(i, v, 1, 3, wood);
        box(i - 1, v + 2, 3, 3, gold);
        dot(i, v + 3, "#fffbd2");
        lamps.push([i, v + 3]);
      }
    }
  }
  function windowPane(x, y, w, h, panes = 1) {
    box(x - 2, y - 2, w + 4, h + 5, "#191c20");
    box(x, y, w, h, "#ed7335");
    box(x + 1, y + 1, w - 2, h - 2, "#ffae3b");
    box(x + 1, y + 2, w - 2, h * 0.58, "#ffdc67");
    box(x + 2, y + 3, w - 4, 2, yellow);
    for (let i = 1; i <= panes; i++)
      box(x + round((i * w) / (panes + 1)), y, 1, h, "#682f24");
    box(x, y + round(h * 0.46), w, 1, "#6b3527");
    box(x - 3, y + h + 1, w + 6, 2, "#aa6434");
    glow(x + w / 2, y + h / 2, w * 1.2, "#ff8c21", 0.36);
  }
  function cabin() {
    // Spruce plank siding, stone chimney and a ridge of staggered clay tiles.
    box(376, 150, 88, 49, "#121e21");
    box(379, 153, 50, 42, "#834934");
    box(429, 153, 33, 42, "#503032");
    for (let i = 0; i < 10; i++) {
      box(379, 154 + 4 * i, 50, 1, "#532c28");
      box(429, 154 + 4 * i, 33, 1, "#301f29");
      box(rand(379, 405), 155 + 4 * i, rand(8, 21), 1, "#ab653b");
    }
    for (const x of [377, 400, 427, 460]) {
      box(x, 153, 3, 43, "#331f24");
      box(x, 153, 1, 43, "#b9633d");
    }
    for (let y = 111; y < 158; y++) {
      const d = round((y - 111) * 0.63);
      box(403 - d, y, d * 2 + 1, 1, y % 4 === 0 ? "#4c2b29" : "#804332");
      if (y % 5 === 0) box(404 - d, y, d - 1, 1, "#b45b35");
    }
    box(434, 98, 12, 32, "#341f26");
    for (let i = 0; i < 8; i++) {
      box(435, 99 + i * 4, 10, 3, "#854132");
      box(435 + (i % 2) * 4, 99 + i * 4, 5, 3, "#be6944");
    }
    box(432, 96, 16, 5, "#44232c");
    box(432, 96, 16, 2, "#e89a54");
    for (let y = 110; y <= 158; y++) {
      const x = 403 + round((y - 110) * 0.65);
      box(x, y, 39, 1, "#281f29");
      if (y < 155) {
        box(
          x,
          y,
          37,
          1,
          ["#643236", "#923e31", "#b84a30", "#a7422e", "#8f382b"][y % 5],
        );
        for (let j = 0; j < 4; j++)
          box(x + (((y - (y % 5)) / 5) % 2) * 4 + j * 9, y, 1, 1, "#702c2a");
        if (r() < 0.45) box(x + rand(1, 30), y, 5, 1, "#e6733e");
      }
    }
    for (let side of [-1, 1]) {
      line(400, 107, 400 + side * 32, 156, "#1c2428", 7);
      line(401, 107, 401 + side * 32, 156, "#ca572e", 4);
      line(402, 106, 402 + side * 32, 155, "#ffad51", 2);
      line(402, 113, 402 + side * 29, 157, "#512a29", 2);
    }
    box(403, 107, 38, 3, "#d86333");
    box(403, 107, 38, 1, "#ffbf5e");
    for (let i = 0; i < 10; i++) box(404 + 4 * i, 108, 1, 3, "#7e3527");
    box(434, 155, 40, 2, "#b05433");
    box(436, 158, 36, 2, "#43262b");
    // Attic
    disk(403, 138, 9, 9, "#341f21");
    disk(403, 138, 7, 7, "#ffac36");
    disk(403, 137, 6, 5, "#ffeb89");
    box(402, 131, 2, 15, "#793323");
    box(396, 137, 15, 2, "#793323");
    glow(403, 138, 17, "#ff9324", 0.44);
    windowPane(383, 165, 13, 17);
    windowPane(436, 164, 18, 15, 2);
    box(403, 162, 19, 34, "#261f22");
    box(405, 163, 15, 32, "#a35a34");
    windowPane(408, 166, 9, 13);
    box(408, 184, 9, 8, "#683428");
    box(417, 183, 2, 2, yellow);
    for (let i = 0; i < 4; i++) {
      box(402 - i * 2, 194 + 3 * i, 22 + i * 4, 4, "#452630");
      box(402 - i * 2, 194 + 3 * i, 22 + i * 4, 2, "#c77542");
    }
    for (let i = 0; i < 3; i++) {
      box(370, 193 + i * 3, 31, 3, i === 0 ? "#aa5f35" : "#372530");
      box(425, 193 + i * 3, 44, 3, i === 0 ? "#bb6738" : "#392833");
    }
    for (const x of [370, 426]) {
      const w = x === 370 ? 30 : 42;
      for (let j = 0; j < w; j += 7) box(x + j, 183, 2, 11, "#542929");
      box(x, 183, w, 2, "#da8244");
      box(x, 185, w, 1, "#6d392c");
    }
    // Warm light spills across the path.
    glow(411, 193, 37, "#ff9a29", 0.35);
    wire(339, 167, 376, 155, 12);
    wire(461, 159, 499, 173, 10);
    for (let x of [365, 475]) {
      box(x, 181, 2, 23, wood);
      box(x - 3, 177, 8, 3, "#343329");
      box(x - 2, 180, 6, 7, "#c46525");
      box(x - 1, 180, 4, 5, yellow);
      lamps.push([x + 1, 182]);
    }
  }
  function details() {
    // Moss and trailing ivy in the seams of the roof tiles.
    for (const [x, y, n] of [
      [374, 153, 6],
      [380, 144, 4],
      [417, 110, 8],
      [448, 130, 5],
      [459, 154, 9],
      [433, 155, 4],
      [394, 195, 5],
      [462, 195, 6],
    ]) {
      for (let j = 0; j < n; j++) {
        const a = x + rand(-5, 5),
          h = rand(2, 10);
        box(a, y - 1, 1, h, deep);
        for (let k = 0; k < h; k += 2) {
          box(
            a + (k % 4 ? -1 : 0),
            y + k,
            2,
            2,
            pick(["#246351", "#32955f", "#467543"]),
          );
          dot(a, y + k, k === 0 ? "#b5d853" : "#76a94f");
        }
      }
    }
    // Window boxes and the little copper tacks on the steps.
    for (const x of [382, 436]) {
      box(x, 180, 15, 3, "#733e2b");
      for (let j = 0; j < 12; j++) {
        const a = x + rand(0, 14),
          b = rand(176, 180);
        box(a, b, 2, 181 - b, "#32674a");
        box(a, b, 2, 1, pick(["#90de64", yellow, "#ff8366", "#f95848"]));
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = 402 - i * 2,
        y = 194 + 3 * i;
      box(x + 2, y, 8 + i, 1, "#ffbc69");
      dot(x + 1, y + 1, wood);
      dot(423 + i * 2, y + 1, wood);
    }
    for (const [x, y, h] of [
      [306, 206, 7],
      [311, 208, 4],
      [385, 209, 6],
      [391, 211, 4],
      [465, 205, 5],
      [490, 211, 8],
      [495, 212, 4],
      [517, 205, 6],
    ]) {
      box(x - 1, y - h, 3, h, "#c98350");
      box(x, y - h, 1, h, cream);
      const w = round(h * 0.6);
      disk(x, y - h, w + 1, w - 1, "#602432");
      disk(x, y - h - 1, w, w - 1, "#ed573f");
      box(x - 2, y - h - 2, 2, 2, cream);
      dot(x + 2, y - h - 1, cream);
      glow(x, y - h, 8, "#ff7640", 0.28);
    }
    for (const [x, y] of [
      [333, 232],
      [355, 229],
      [410, 250],
      [449, 240],
      [495, 227],
      [484, 239],
    ]) {
      for (let j = 0; j < 3; j++) {
        const a = x + j * 3,
          h = rand(5, 16);
        box(a, y, 1, h, "#15473e");
        for (let k = 0; k < h; k += 3)
          box(a + (k % 2 ? -1 : 0), y + k, 2, 2, "#247466");
        dot(a, y + h, "#94d896");
      }
    }
  }
  let doorTime = -10,
    doorTimer;
  const door = surface.parentNode.querySelector("#door");
  function knock() {
    doorTime = t;
    door.setAttribute("aria-label", "BOOOO! A little ghost appeared.");
    clearTimeout(doorTimer);
    doorTimer = setTimeout(() => {
      doorTime = -10;
      door.setAttribute("aria-label", "Knock on the cabin door");
      render();
    }, 3200);
  }
  function doorstep() {
    const age = reduced() && doorTime >= 0 ? 1 : t - doorTime;
    if (age >= 3 || doorTime < 0) {
      if (door.matches(":hover,:focus-visible") || t % 7 < 1.2) {
        const shine = round(1 + sin(t * 6));
        star(418, 183, cream, shine + 1);
        glow(418, 183, 8, gold, 0.55);
      }
      return;
    }
    const phase = min(age, 3 - age);
    const turn = min(1, phase / 0.35),
      w = round(15 * cos((turn * Math.PI) / 2));
    box(405, 163, 15, 31, "#381c31");
    box(406, 164, 13, 29, "#65343a");
    box(407, 165, 11, 28, "#ff913b");
    box(408, 170, 9, 23, "#ffce68");
    glow(413, 188, 27, "#ffa637", 0.6);
    if (w > 0) {
      g.drawImage(land.canvas, 405, 163, 15, 31, 405, 163, w, 31);
      box(405 + w, 163, 2, 31, "#4e2726");
      box(404 + w, 183, 2, 2, yellow);
    }
    if (phase < 0.29) return;
    const pop = min(1, (phase - 0.29) / 0.25);
    g.save();
    g.translate(412, round(184 - pop * 10 + sin(age * 6) * 2));
    g.scale(0.28 + 0.72 * pop, 0.28 + 0.72 * pop);
    glow(0, -2, 25, "#b7ffea", 0.8);
    for (const i of [-1, 1]) {
      line(8 * i, 1, 15 * i, -6, ink, 5);
      line(8 * i, 1, 15 * i, -6, cream, 3);
    }
    disk(0, -3, 12, 12, ink);
    disk(0, -3, 10, 10, cream);
    for (let j = -12; j <= 12; j++) {
      const h = round(12 + sin(age * 8 + j * 0.67) * 2);
      box(j, 0, 1, h + 2, ink);
      if (abs(j) < 11) {
        box(j, -1, 1, h, "#94decf");
        box(j, -1, 1, h - 3, cream);
      }
    }
    for (const i of [-1, 1]) {
      disk(i * 5, -5, 2, 3, ink);
      dot(i * 5, -6, "white");
      box(i * 8 - 2, 0, 4, 2, "#ff977f");
    }
    disk(0, 2, 3, 4, ink);
    box(-1, 3, 3, 2, "#ff8067");
    g.restore();
    if (pop < 0.7) return;
    const y = round(120 + sin(age * 5) * 2);
    for (const [p, c] of [
      [3, ink],
      [1, "#f29854"],
      [0, cream],
    ]) {
      box(377 - p, y - p, 70 + 2 * p, 24 + 2 * p, c);
      box(374 - p, y + 3 - p, 76 + 2 * p, 18 + 2 * p, c);
      for (let j = 0; j < 7; j++)
        box(406 + j - p, y + 23 + j, 13 - 2 * j + 2 * p, 1 + p, c);
    }
    const letters = {
      B: [30, 17, 17, 30, 17, 17, 30],
      O: [14, 17, 17, 17, 17, 17, 14],
      "!": [4, 4, 4, 4, 4, 0, 4],
    };
    [..."BOOOO!"].forEach((char, k) => {
      letters[char].forEach((bits, j) => {
        for (let a = 0; a < 5; a++)
          if (bits & (16 >> a))
            box(
              378 + k * 12 + a * 2,
              y + 5 + j * 2 + sin(age * 9 + k),
              2,
              2,
              k === 5 ? "#cd422e" : ink,
            );
      });
    });
    for (const i of [-1, 1]) star(412 + i * 46, y + 14 + i * 7, gold, 3);
  }
  function pond() {
    for (const [x, y, w, bloom] of [
      [295, 295, 8, 1],
      [307, 300, 6, 0],
      [320, 295, 5, 0],
      [463, 289, 8, 1],
      [474, 285, 5, 0],
      [494, 300, 9, 0],
      [509, 305, 7, 1],
      [284, 289, 5, 0],
    ]) {
      const a = x + round(sin(t * 0.86 + x) * 2),
        b = y + round(sin(t * 1.3 + y));
      disk(a, b + 1, w, 2, "#063035");
      disk(a, b, w, 2, "#28735c");
      box(a - w + 1, b - 1, w, 1, "#6dbb81");
      box(a, b, w, 1, "#0b4643");
      if (bloom) {
        disk(a, b - 3, 4, 2, "#e47f68");
        box(a - 1, b - 7, 3, 5, "#ffcc9a");
        for (const i of [-1, 1]) box(a + i * 3 - 1, b - 5, 2, 2, "#fff1bb");
        glow(a, b - 4, 9, "#ff9d5e", 0.41);
        box(a - 1, b + 4, 4, 1, "#ffac6977");
      }
    }
  }
  function fireflies() {
    for (let j = 0; j < 32; j++) {
      const k = j * 2.41,
        side = j % 2;
      const x =
        (side ? 506 : 293) +
        sin(k * 7) * 28 +
        sin(k + t * 0.76) * 14 +
        sin(t * 2 + k) * 2;
      const y = 156 + ((j * 37) % 136) + cos(k + t * 0.9) * 11;
      const pulse = 0.5 + 0.5 * sin(t * (1.75 + (j % 4) * 0.23) + k);
      if (pulse < 0.15) continue;
      const color = j % 3 ? "#c4ff64" : "#ffbb3b";
      glow(x, y, 5 + pulse * 7, color, pulse * 0.65);
      g.globalAlpha = pulse;
      if (pulse > 0.72) {
        const flap = sin(k + t * 23) > 0 ? 2 : 1;
        dot(x - flap, y - 2, "#daffdf");
        dot(x + flap, y - 2, "#daffdf");
        dot(x, y - 1, deep);
      }
      box(x, y, pulse > 0.85 ? 2 : 1, 2, cream);
      dot(x - 2, y + 2, color);
      g.globalAlpha = 1;
    }
  }

  function build() {
    seed = 27;
    g = land;
    for (const [x, y, h] of [
      [348, 204, 80],
      [361, 202, 105],
      [379, 201, 89],
      [456, 201, 96],
      [479, 208, 122],
      [494, 207, 86],
      [510, 209, 65],
      [324, 208, 51],
      [335, 208, 70],
      [466, 203, 72],
    ])
      fir(x, y, h);
    rock();
    cabin();
    for (let i = 0; i < 26; i++) {
      const x = rand(314, 518);
      if (x < 398 || x > 430) bush(x, rand(200, 206), 5, rand(2, 9));
    }
    for (const [x, y, h] of [
      [317, 209, 44],
      [506, 209, 59],
      [351, 201, 49],
      [489, 206, 45],
    ])
      fir(x, y, h);
    for (let i = 0; i < 85; i++) {
      const x = rand(310, 522),
        y = rand(201, 211);
      if (x > 397 && x < 426) continue;
      box(x, y, 1, 3, needles[4]);
      box(x, y, 2, rand(1, 2), pick([yellow, gold, "#ff8561", "#fff5ce"]));
    }
    // Stream across the grass, ending at the lip of the falls.
    for (let i = 0; i < 14; i++) {
      let x = 379 - i * 1.25 + sin(i * 0.6) * 2;
      box(x, 202 + i, 9 + i * 0.56, 1, pick(["#4baca5", "#339996", "#77d3ae"]));
      box(x + rand(0, 6), 202 + i, rand(2, 6), 1, "#a2ecc7");
    }
    details();
  }
  const sparks = [],
    dust = [],
    ripples = [],
    previous = layer();
  let sunrise = -10,
    curious = false;
  let joy = -10,
    heart = -10,
    rain = false,
    meteor = 0,
    doze = false;
  let grumpy = false;
  const ink = "#091c29",
    pine = "#186061",
    jade = "#27977c",
    mint = "#65dfa6",
    rim = "#b4fac3",
    cream = "#fff6c3";
  // The popup portrait uses the very same head and paws as the island sprite.
  const portraits = Array.from(
    document.querySelectorAll("dialog,#toast,nav"),
    (el) => {
      const c = document.createElement("canvas");
      c.className = "keeper";
      c.setAttribute("aria-hidden", "true");
      c.width = 74;
      c.height = 51;
      el.prepend(c);
      return c.getContext("2d");
    },
  );
  const walker = layer(78, 64);
  function updatePortraits() {
    const saved = g;
    for (const ctx of portraits) {
      g = ctx;
      g.clearRect(0, 0, 74, 51);
      monster(37, 51, true);
    }
    g = walker;
    g.clearRect(0, 0, 78, 64);
    monster(41, 50, false, true);
    g = saved;
  }
  function monster(x, y, portrait = false, small = false) {
    const asleep = doze && !portrait && !small,
      mad = grumpy && !asleep,
      age = t - joy;
    const happy = !small && !portrait && !mad && !asleep && age < 3.1;
    const blink = asleep || (!small && !portrait && t % 4.3 > 4.14);
    const jump = happy ? round(abs(sin(age * 7)) * max(0, 11 - age * 6)) : 0;
    const lift = portrait ? 0 : round(sin(t * (mad ? 11 : asleep ? 1.6 : 3)));
    const sides = [-1, 1];
    g.save();
    g.translate(round(x), round(y) - jump);
    if (!portrait) {
      // A ridged tail with a lantern-bright flame at the tip.
      const flick = round(sin(t * (mad ? 10 : 3)) * 4);
      for (let i = 0; i < 23; i++) {
        const a = -12 - i,
          b = 5 - i * i * 0.036 + (flick * i) / 22;
        disk(a, b, 4, 4, ink);
        disk(a, b - 1, 3, 2, jade);
        box(a, b - 3, 1, 2, mint);
        if (i % 5 === 2) box(a - 1, b - 5, 2, 3, gold);
      }
      const ty = -16 + flick;
      glow(-35, ty, 14, "#ff9945", 0.6);
      disk(-35, ty, 5, 6, ink);
      disk(-35, ty, 4, 5, "#ee6234");
      line(-37, ty - 2, -36, ty - 7, "#ff9236", 2);
      disk(-35, ty + 1, 3, 3, gold);
      box(-36, ty - 1, 2, 4, cream);
      dot(-32, ty - 6, yellow);
      disk(0, -2, 19, 14, ink);
      disk(0, -2, 17, 12, pine);
      disk(1, 0, 15, 10, jade);
      disk(1, 1, 12, 9, "#d48a49");
      disk(1, 0, 11, 9, "#ffdc83");
      disk(2, -2, 9, 7, cream);
      for (let j = 0; j < 3; j++)
        box(-5 + j, 1 + j * 3, 12 - j * 2, 1, "#e8ab60");
      for (const i of sides) {
        const u = i * 12,
          v = 7 - (mad ? round(max(0, sin(t * 11 * i)) * 4) : 0);
        disk(u, v, 8, 5, ink);
        disk(u, v, 6, 3, jade);
        disk(u, v - 1, 5, 2, mint);
        for (let j = -1; j <= 1; j++) {
          box(u + j * 3 - 1, v, 2, 3, pine);
          box(u + j * 3 - 1, v, 2, 2, cream);
        }
      }
      // Scarf tails, stitched edge and a brass bell.
      for (let j = 0; j < 16; j++) {
        const v = -10 + round(j * 0.45 + sin(j * 0.29 - t * 4) * 1.5);
        box(12 + j, v, 2, 7, ink);
        box(12 + j, v + 1, 1, 4, j === 12 ? gold : "#e34d38");
        dot(12 + j, v + 1, "#ff9560");
      }
      disk(0, -8, 19, 7, ink);
      disk(0, -8, 18, 6, "#ab322c");
      box(-14, -7, 29, 4, "#ef553b");
      box(-11, -4, 23, 1, "#ff9560");
      disk(1, -2, 4, 4, ink);
      disk(1, -2, 3, 3, gold);
      box(0, -4, 2, 2, cream);
      box(0, -1, 3, 1, "#a45728");
      dot(1, 0, ink);
    }
    const v = -23 + lift;
    for (const i of sides) {
      // Horns curve out and up. Each band has light and shadow.
      for (let j = 0; j < 16; j++) {
        const a = i * round(18 - j * 0.52 + sin(j * 0.32) * 1.5),
          b = v - 25 + j,
          w = round(j * 0.36);
        box(a - w - 2, b, 2 * w + 5, 3, ink);
      }
      for (let j = 1; j < 16; j++) {
        const a = i * round(18 - j * 0.52 + sin(j * 0.32) * 1.5),
          b = v - 25 + j,
          w = round(j * 0.36);
        const stripe = j === 6 || j === 11;
        box(
          a - w,
          b,
          2 * w + 1,
          1,
          stripe ? "#c15c32" : j < 6 ? "#ffdf78" : "#ffa944",
        );
        box(a - w, b, min(w, 2), 1, stripe ? "#873733" : "#df7034");
        if (!stripe) box(a + w - 1, b, 2, 1, cream);
      }
      // Folded leaf ears. Inner coral cartilage and a single earring.
      const wiggle = portrait ? 0 : round(sin(t * 4 + i) * 1.3) + (mad ? 5 : 0);
      for (let j = 0; j < 16; j++) {
        const a = i * (33 - j),
          b = v - 8 + round(j * 0.23 + wiggle * (1 - j / 16)),
          h = min(14, j + 1);
        box(a - 1, b - 2, 3, h + 4, ink);
      }
      for (let j = 0; j < 16; j++) {
        const a = i * (33 - j),
          b = v - 8 + round(j * 0.23 + wiggle * (1 - j / 16)),
          h = min(14, j + 1);
        box(a, b, 1, h, jade);
        box(a, b, 1, 2, mint);
        dot(a, b, rim);
        if (j > 3) box(a, b + 3, 1, h - 4, "#a44c42");
        if (j > 5) box(a, b + 4, 1, h - 6, "#ff996e");
      }
      if (i === 1) {
        disk(28, v + 2 + wiggle, 2, 3, ink);
        box(27, v + wiggle, 3, 4, gold);
        box(28, v + 1 + wiggle, 1, 2, ink);
        dot(27, v + wiggle, cream);
      }
    }
    // Round cheeks, a dark rim below the chin and a moonlit crown.
    const width = (j) => round(22 * (1 - (abs(j) / 17) ** 2.55) ** 0.4);
    for (let j = -15; j <= 15; j++)
      box(-width(j) - 2, v + j - 2, width(j) * 2 + 5, 5, ink);
    for (let j = -15; j <= 15; j++) {
      const w = width(j);
      box(
        -w,
        v + j,
        w * 2 + 1,
        1,
        j > 12 ? pine : j > 10 ? jade : j < -12 ? rim : mint,
      );
      if (j >= -12 && j <= 11) {
        box(-w, v + j, 3 + max(0, j - 6), 1, jade);
        box(-w + 3, v + j, 2, 1, "#43c992");
        box(w - 1, v + j, 2, 1, j > 6 ? jade : rim);
      }
    }
    for (const [a, b, w] of [
      [-13, -10, 6],
      [-16, -8, 4],
      [8, -12, 4],
      [15, -8, 2],
      [-5, -7, 2],
      [1, -10, 3],
      [5, -8, 2],
      [-18, 2, 2],
      [17, 1, 2],
    ]) {
      box(a, v + b, w, 2, b < -9 ? rim : "#38b789");
      dot(a, v + b - 1, cream);
    }
    for (const [a, h] of [
      [-5, 4],
      [0, 7],
      [5, 3],
    ]) {
      for (let j = 0; j < h; j++) {
        const b = v - 14 - j,
          w = h - j;
        box(a - w + j * 0.4, b - 2, w * 2, 2, ink);
        box(a - w + j * 0.4, b, w * 2, 2, j > h - 3 ? rim : mint);
      }
    }
    for (const i of sides) {
      const u = i * 10,
        eyeY = v + 1;
      if (mad) disk(i * 14, v + 6, 7, 4, "#ff7857");
      else disk(i * 15, v + 6, 4, 2, "#ff9d83");
      for (let j = 0; j < 3; j++)
        line(i * 15 - 2 + j * 2, v + 6, i * 15 - 3 + j * 2, v + 7, "#ffd1a0");
      if (happy || blink) {
        box(u - 4, eyeY, 9, 2, ink);
        if (happy) {
          box(u - 2, eyeY - 2, 5, 2, ink);
          dot(u - 4, eyeY + 2, ink);
          dot(u + 4, eyeY + 2, ink);
        }
      } else {
        const dx = portrait || mad ? 0 : round(max(-1, min(1, mouse - 1))),
          dy = portrait || mad ? 0 : round(tilt * 0.5);
        disk(u, eyeY, 5, 6, "#a6f5bc");
        disk(u, eyeY - 1, 5, 6, ink);
        disk(u + dx, eyeY, 4, 4, mad ? "#9b392b" : "#285061");
        disk(u + dx, eyeY - 1 + dy, 4, 4, "#101626");
        box(u - 3 + dx, eyeY - 4 + dy, 3, 3, "#fffef1");
        dot(u + 1 + dx, eyeY - 2 + dy, cream);
        box(u + 1, eyeY + 2, 2, 2, mad ? gold : "#7be2d0");
        if (mad) {
          for (let j = 0; j < 12; j++)
            box(u + i * (j - 6), v - 8, 1, 8 - round(j * 0.48), mint);
          line(u - i * 6, v - 1, u + i * 5, v - 7, ink, 3);
        } else box(u - 2, v - 8, 4, 1, "#228778");
      }
      dot(i * 2, v + 3, pine);
    }
    if (mad) {
      box(-4, v + 7, 9, 2, ink);
      box(-6, v + 8, 3, 3, ink);
      box(4, v + 8, 3, 3, ink);
      box(2, v + 9, 2, 2, cream);
    } else {
      const h = happy && age < 0.86 && sin(t * 25) > 0 ? 3 : happy ? 7 : 4;
      box(-6, v + 6, 13, h - 1, ink);
      box(-4, v + 7, 9, h, ink);
      box(-2, v + 5 + h, 5, 2, "#ff706b");
      for (const a of [-5, 3]) {
        box(a, v + 6, 3, 2, cream);
        dot(a + 1, v + 8, "white");
      }
    }
    if (portrait) g.clearRect(-37, -6, 74, 8);
    for (const i of sides) {
      const a = i * (portrait ? 15 : 16),
        b = portrait ? -6 : happy ? round(sin(t * 13) * 2) - 10 : mad ? -6 : -4;
      disk(a, b, 6, 5, ink);
      disk(a, b, 5, 4, jade);
      disk(a, b - 1, 4, 3, mint);
      box(a - 2, b - 3, 4, 1, rim);
      for (let j = -1; j < 2; j++) box(a + j * 3 - 1, b + 1, 2, 2, cream);
    }
    if (portrait || small) {
      g.restore();
      return;
    }
    if (mad) {
      // Stomping, an anger mark and little puffs of steam.
      for (const i of sides) {
        const k = (t * 1.65 + (i + 1) * 0.25) % 1;
        g.globalAlpha = 1 - k;
        disk(i * (26 + 9 * k), -24 - 16 * k, round(3 + k * 2), 3, cream);
        g.globalAlpha = 1;
        for (const j of sides) {
          const a = 2 + i * 2,
            b = -49 + lift + j * 2;
          line(a, b, a + i * 4, b, "#ff6452", 2);
          line(a, b, a, b + j * 4, "#ff6452", 2);
        }
      }
    } else if (happy) heartPixel(0, -60 + lift, 2);
    else if (!asleep && (curious || (t % 16 > 11 && t % 16 < 14))) {
      const b = -66 + lift;
      disk(-7, b + 15, 2, 2, yellow);
      disk(-12, b + 11, 3, 3, yellow);
      disk(-18, b, 14, 11, ink);
      disk(-18, b, 13, 10, cream);
      disk(-18, b, 7, 7, "#844425");
      disk(-18, b - 1, 6, 6, "#ffb450");
      for (const [a, y] of [
        [-20, -4],
        [-15, -2],
        [-21, 1],
        [-17, 2],
      ])
        box(a, b + y, 2, 2, wood);
    }
    if (asleep) {
      for (let j = 0; j < 3; j++) {
        const n = 2 + j,
          a = 24 + j * 6,
          b = -36 - j * 6 + lift;
        box(a, b, n, 1, yellow);
        line(a + n - 1, b, a, b + n, yellow);
        box(a, b + n, n, 1, yellow);
      }
    }
    g.restore();
  }
  function heartPixel(x, y, s) {
    const c = "#ff7866";
    for (let j = 0; j < 6; j++) {
      const a = [5, 7, 7, 5, 3, 1][j];
      box(x - ((a - 1) * s) / 2, y + j * s, a * s, s, c);
    }
    box(x, y, s, s, "#163539");
    box(x - s * 2, y + s, s, s, "#ffe5af");
  }
  function spray(x, y) {
    for (let j = 0; j < 26; j++) {
      const a = r() * tau,
        force = rand(13, 49);
      sparks.push({
        x,
        y,
        dx: cos(a) * force,
        dy: sin(a) * force,
        l: rand(7, 16) * 0.1,
        b: t,
        c: pick([yellow, gold, "#ff765c", "#72fed3"]),
      });
    }
    if (sparks.length > 180) sparks.splice(0, 26);
  }
  function falls() {
    for (let i = 0; i < 16; i++) {
      const speed = 48 + (i % 5) * 17;
      const x = 362 + i;
      const c = ["#207d81", "#2c9192", "#57cbbc", "#359fa4", "#b5fbcd"][
        [0, 2, 3, 1, 2, 4, 2, 1, 3, 1, 3, 2, 2, 1, 0, 1][i]
      ];
      box(x, 214, 1, shore - 214, c);
      for (let j = 0; j < 3; j++) {
        const y = 214 + ((i * 73 + j * 24 + t * speed) % 55);
        box(x, y, 1, min(5 + (i % 4), 271 - y), "#c7ffe882");
      }
      box(x, 212 + (i % 3), 1, 2, "#b8ffcf");
    }
    for (let i = 0; i < 23; i++) {
      const k = (i * 0.38 + t * 1.37) % 1,
        side = i % 2 ? 1 : -1;
      box(
        370 + side * (5 + k * (i % 10)),
        266 - abs(sin(k * Math.PI)) * 7 + k * 3,
        2,
        2,
        "#baffda",
      );
    }
    for (let i = 0; i < 3; i++)
      box(354 + sin(t * 4 + i) * 4, 266 + i * 2, 27 + i * 4, 1, "#88d8bb");
  }
  function moon() {
    const x = 498,
      y = 70;
    glow(x, y, 60, "#ffe798", 0.32);
    // A disk with an off-center bite.
    for (let i = -17; i <= 17; i++)
      for (let j = -17; j <= 17; j++) {
        const d = i * i + j * j;
        if (d <= 290 && (mode || (i - 7) ** 2 + (j + 6) ** 2 > 238))
          dot(x + i, y + j, j > 9 ? "#ffcd71" : "#fff09d");
      }
    glow(x, y, 24, "#ffd163", 0.25);
  }
  function drawEnvironment() {
    g = front;
    g.imageSmoothingEnabled = false;
    g.drawImage(horizon.canvas, 0, 0);
    for (const a of dust) {
      const [x, y, p, k] = a,
        l = sin(p + t * (k + 1));
      g.globalAlpha = 0.52 + 0.38 * l;
      if (k > 0.942 && l > 0)
        star(x, y, y % 2 ? yellow : "#acffdb", l > 0.9 ? 3 : 1);
      else dot(x, y, "#acf6dc");
    }
    g.globalAlpha = 1;
    moon();
    const delta = round(shift * 0.5 + sin(t * 0.06) * 19);
    g.drawImage(clouds.canvas, delta, 0);
    g.drawImage(clouds.canvas, delta - W, 0);
    g.drawImage(clouds.canvas, delta + W, 0);
    if (t > nextStar) {
      nextStar = t + 6;
      meteor = t;
    }
    const phase = (t - meteor) / 1.65;
    if (phase < 1) {
      let x = 414 - 157 * phase,
        y = 32 + 69 * phase;
      g.globalAlpha = sin(phase * Math.PI);
      for (let i = 0; i < 40; i++)
        dot(
          x + i,
          y - i * 0.44,
          i < 8 ? yellow : i < 20 ? "#a3e7b5" : "#5da8a1",
        );
      star(x, y, "#ffeec0", 2);
      glow(x, y, 7, gold, 0.45);
      g.globalAlpha = 1;
    }
    g.drawImage(distant.canvas, round(-shift * 0.3), 0);
    // Migrating geese.
    for (let j = 0; j < 5; j++) {
      let x = 550 - ((t * 7) % 344) - 7 * j,
        y = 130 + sin(t * 0.52 + j * 0.7) * 4 - abs(j - 2) * 3;
      let angle = sin(t * 5 + j * 0.8) * 2;
      line(x - 3, y - angle, x, y, deep);
      line(x, y, x + 3, y - angle, deep);
    }
    g.drawImage(pinebank.canvas, round(-shift * 0.6), 0);
  }
  function drawIsland() {
    g.save();
    g.translate(round(shift), round(bob + pitch));
    for (let j = 0; j < 8; j++) {
      const a = (t * 0.17 + j / 8) % 1,
        x = 439 + sin(a * 8) * 3 + a * a * 35,
        y = 96 - a * 51;
      g.globalAlpha = (1 - a) * 0.6;
      if (t - heart < 5) heartPixel(x, y, 1);
      else disk(x, y, round(2 + a * 6), round(3 + a * 4), "#a6cdad");
    }
    g.globalAlpha = 1;
    g.drawImage(land.canvas, 0, 0);
    if (!light) {
      for (const [x, y, w, h] of [
        [383, 165, 13, 17],
        [408, 166, 9, 13],
        [436, 164, 18, 15],
      ])
        box(x, y, w, h, "#122934ed");
      disk(403, 138, 7, 7, "#0b2631");
    } else {
      for (const [x, y] of lamps)
        glow(x, y, 10 + round(sin(t * 3 + x) * 2), "#ff901a", 0.62);
      glow(401, 171, 60, "#ff911c", 0.22 + 0.04 * sin(t * 4));
    }
    doorstep();
    monster(341, 196);
    g.restore();
    g.save();
    g.translate(round(shift), round(bob + pitch));
    falls();
    g.restore();
  }
  function water() {
    const lw = lake.canvas;
    // Mirror the bank and compress the further rows to suggest perspective.
    lake.drawImage(surface, 0, shore - 137, W, 137, 0, 0, W, 70);
    for (let j = 0; j < 70; j++) {
      const l = round(
        sin(j * 1.38 + t * 2.1) * 2 + sin(j * 0.48 - t * 1.35) * (j * 0.12),
      );
      g.drawImage(lw, 0, 69 - j, W, 1, l, j + shore, W, 1);
    }
    const tint = g.createLinearGradient(0, shore, 0, H);
    tint.addColorStop(0, mode ? "#3923398a" : "#0e434a7a");
    tint.addColorStop(1, "#061621e9");
    box(0, shore, W, 70, tint);
    for (let j = 0; j < 165; j++) {
      let y = shore + ((j * 33) % 65),
        x = ((j * 419) % W) + sin(t * 0.55 + j) * 8;
      g.globalAlpha = 0.2 + 0.17 * sin(t * 3 + j);
      box(x, y, 2 + (j % 17), 1, x > 393 && x < 452 ? gold : "#6ddfc7");
    }
    g.globalAlpha = 1;
    for (let j = 0; j < 4; j++)
      box(349 + shift + sin(t * 3 + j) * 3, shore + j * 2, 38, 1, "#86e4c1");
  }
  function render(dt = 0) {
    if (!reduced()) {
      t += dt;
      shift += (mouse - shift) * (1 - Math.exp(-dt * 5));
      pitch += (tilt - pitch) * (1 - Math.exp(-dt * 5));
      bob = sin(t * 1.25) * 2;
    } else {
      shift = pitch = bob = 0;
    }
    drawEnvironment();
    glow(423, 239, 104, "#6ef8ab", 0.38);
    drawIsland();
    water();
    pond();
    g.drawImage(foreground.canvas, round(-shift), 0);
    for (const [x, y, p, z] of dust.slice(0, 103)) {
      const u = x + sin(t * 0.65 + p) * 11,
        v = 147 + y * 0.93 + cos(t * 0.8 + p) * 8,
        lit = sin(t * 2 + p);
      if (lit < -0.2) continue;
      g.globalAlpha = 0.43 + 0.53 * lit;
      if (z > 0.72) glow(u, v, 6, "#ffbf35", 0.79);
      box(u, v, z > 0.92 ? 2 : 1, 1, yellow);
    }
    g.globalAlpha = 1;
    fireflies();
    if (rain)
      for (let i = 0; i < 270; i++) {
        const y = (t * (92 + (i % 55)) + i * 179) % H,
          x = (i * 231 - y * 0.21 + W) % W;
        line(x, y, x - 1, y + 5, "#baffef6d");
      }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i],
        a = t - s.b;
      if (a > s.l) {
        sparks.splice(i, 1);
        continue;
      }
      g.globalAlpha = 1 - a / s.l;
      star(s.x + s.dx * a, s.y + s.dy * a + 32 * a * a, s.c, 1);
    }
    g.globalAlpha = 1;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const [x, y, at] = ripples[i],
        a = t - at;
      if (a > 2) {
        ripples.splice(i, 1);
        continue;
      }
      g.globalAlpha = (1 - a / 2) * 0.7;
      for (let j = 0; j < 120; j++)
        dot(
          x + cos(j * 0.05236) * a * 30,
          y + sin(j * 0.05236) * a * 6,
          "#bcffed",
        );
      g.globalAlpha = 1;
    }
    // A stepped circular reveal expands from the moon.
    if (t - sunrise < 1.05 && !reduced()) {
      const progress = (t - sunrise) / 1.05,
        radius = 555 * (1 - Math.pow(1 - progress, 2));
      g.save();
      g.beginPath();
      g.rect(0, 0, W, H);
      for (let row = 0; row < H; row += 4) {
        let diff = Math.abs(row - 70);
        if (diff >= radius) continue;
        const half = 4 * Math.round(Math.sqrt(radius ** 2 - diff ** 2) / 4);
        g.rect(498 - half, row, half * 2, 4);
      }
      g.clip("evenodd");
      g.drawImage(previous.canvas, 0, 0);
      g.restore();
    }
  }
  surface.parentNode.querySelector("#creature").onpointerenter = (e) => {
    curious = e.pointerType === "mouse";
  };
  surface.parentNode.querySelector("#creature").onpointerleave = () => {
    curious = false;
  };
  function start() {
    if (live && !document.hidden && !reduced() && !frame)
      frame = requestAnimationFrame(loop);
  }
  function loop(now) {
    frame = 0;
    if (reduced() || !live || document.hidden) return;
    if (now - last >= 1000 / 32) {
      render(min(0.06, (now - last) / 1000));
      last = now;
    }
    start();
  }
  function effect(key, x = 0, y = 0) {
    if (key === "knock") knock();
    if (key === "angry") {
      grumpy = true;
      joy = -10;
      doze = false;
      updatePortraits();
    }
    if (key === "cookie") {
      grumpy = false;
      updatePortraits();
      joy = t;
      doze = false;
      curious = false;
    }
    if (key === "lights") {
      light = !light;
      doze = !light;
    }
    if (key === "chimney") heart = t;
    if (key === "moon") {
      previous.drawImage(surface, 0, 0);
      sunrise = t;
      mode = 1 - mode;
      sky();
    }
    if (key === "rain") rain = !rain;
    if (key === "splash") {
      ripples.push([x, y, t]);
      if (ripples.length > 10) ripples.shift();
    }
    if (key === "star") {
      meteor = t;
      nextStar = t + 6;
      star(x, y, yellow);
      spray(x, y);
    }
    render();
  }
  function point(e) {
    const b = surface.getBoundingClientRect();
    return [
      ((e.clientX - b.x) * W) / b.width,
      ((e.clientY - b.y) * H) / b.height,
    ];
  }
  surface.onpointermove = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "mouse") {
      mouse = (x / W - 0.5) * 9;
      tilt = (y / H - 0.5) * 4;
    }
  };
  surface.onpointerleave = () => {
    mouse = tilt = 0;
  };
  surface.onclick = (e) => {
    const [x, y] = point(e);
    if (y > shore) {
      effect("splash", x, y);
      onGift("splash");
    } else if (y < 162) {
      effect("star", x, y);
      onGift("star");
    } else if (x > 350 && x < 390) {
      effect("rain");
      onGift("rain");
    } else {
      spray(x, y);
    }
  };
  sky();
  build();
  updatePortraits();
  for (let i = 0; i < 435; i++)
    dust.push([rand(0, W), rand(0, 202), r() * tau, r()]);
  render();
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    start();
  }).observe(surface);
  document.addEventListener("visibilitychange", start);
  document.addEventListener("motionchange", () => {
    render();
    start();
  });
  start();
  effect.walker = walker.canvas;
  return effect;
}
