// A little world in a 576 × 336 coordinate system. Each scenery plane is
// painted once at native pixel resolution. Water samples the current sky.
function makeGrove(surface, reduced, onGift, getMood) {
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
  const door = surface.parentNode.querySelector("#door"),
    pet = surface.parentNode.querySelector("#creature"),
    thought = surface.parentNode.querySelector("#thought");
  const clamp01 = (value) => max(0, min(1, value));
  const startWalk = 0.42,
    walkSeconds = 2.06,
    shutAt = startWalk + walkSeconds,
    duration = shutAt + 0.25;
  let trip = null,
    inside = false,
    linger = 0;
  // Run the path backwards on the way out. Door, footfalls and perspective
  // all use this same clock. Background tabs never accumulate missed steps.
  function travel(inward, events) {
    if (trip) return;
    trip = { inward, events, elapsed: 0, walking: false };
    pet.hidden = true;
    thought.hidden = true;
    curious = false;
    linger = 0;
    if (reduced()) finishTrip();
    else start();
    render();
  }
  function finishTrip() {
    const { events, inward } = trip;
    inside = inward;
    pet.hidden = inside;
    trip = null;
    events.steps(false);
    events.done();
  }
  function advanceTrip(seconds) {
    if (!trip) return;
    const a = trip;
    a.elapsed += seconds;
    const clock = a.inward ? a.elapsed : duration - a.elapsed;
    const walking = clock >= startWalk && clock < shutAt;
    if (walking !== a.walking) {
      a.walking = walking;
      a.events.steps(walking);
    }
    if (a.elapsed >= duration) finishTrip();
  }
  function doorstep(opening) {
    if (opening <= 0) {
      if (inside || door.matches(":hover,:focus-visible") || t % 7 < 1.2) {
        star(418, 183, cream, round(1 + sin(t * 6)) + 1);
        glow(418, 183, 8, gold, 0.55);
      }
      if (inside) {
        // Someone is peeking through the little window.
        const peek = t % 4.5 > 4.3 ? 1 : 3;
        box(408, 166, 9, 13, ink);
        for (const a of [409, 414]) box(a, 171, 2, peek, cream);
        box(412, 166, 1, 13, wood);
        box(408, 175, 9, 1, wood);
        const y = 151 + round(1.5 * sin(t * 3));
        for (const [offset, color] of [
          [1, ink],
          [0, gold],
        ]) {
          box(411 - offset, y - offset, 3 + offset * 2, 6 + offset * 2, color);
          for (let i = 0; i < 5; i++)
            box(
              408 + i - offset,
              y + 5 + i,
              9 - 2 * i + offset * 2,
              1 + offset,
              color,
            );
        }
      }
      return;
    }
    const w = round(15 * cos((opening * Math.PI) / 2));
    box(405, 163, 15, 31, "#381c31");
    box(406, 164, 13, 29, "#65343a");
    box(407, 165, 11, 28, "#ff913b");
    box(408, 170, 9, 23, "#ffce68");
    glow(413, 188, 27, "#ffa637", 0.6);
    if (w) {
      g.drawImage(land.canvas, 405, 163, 15, 31, 405, 163, w, 31);
      box(405 + w, 163, 2, 31, "#4e2726");
      box(404 + w, 183, 2, 2, yellow);
    }
  }
  function cabinScene() {
    if (!trip) {
      doorstep(0);
      if (!inside) monster(342, 197);
      return;
    }
    const clock = trip.inward ? trip.elapsed : duration - trip.elapsed;
    const p = clamp01((clock - startWalk) / walkSeconds);
    const open = min(
      clamp01((p - 0.53) / 0.22),
      clamp01((duration - clock) / 0.25),
    );
    doorstep(open);
    if (p >= 1) return;
    const approach = clamp01(p / 0.76),
      stairs = clamp01((p - 0.76) / 0.24);
    const x = 342 + approach * 65 + stairs * 5,
      feet = 208 - approach * 3 - stairs * 13;
    const size = 1 - 0.43 * approach - 0.26 * stairs;
    const stride = sin(10 * Math.PI * p);
    g.save();
    if (p > 0.925) {
      // Pass behind the door frame as the feet cross the threshold.
      const border = round((1 - p) * 200);
      g.beginPath();
      g.rect(405 - border, 155, 15 + border * 2, 44);
      g.clip();
      g.globalAlpha = clamp01((1 - p) / 0.055);
    }
    g.translate(round(x), round(feet - 11 * size - abs(stride) * 1.7 * size));
    g.scale(trip.inward ? size : -size, size);
    monster(0, 0, "walking", stride);
    g.restore();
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
  // Fade foreground lights near the eyes so the face stays readable.
  function faceClearance(x, y) {
    const dx = abs(x - 342 - shift) - 22,
      dy = abs(y - 177 - bob - pitch) - 17;
    return max(0, min(1, max(dx, dy) / 10));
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
      const pulse =
        (0.5 + 0.5 * sin(t * (1.75 + (j % 4) * 0.23) + k)) *
        faceClearance(x, y);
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
  let sulkStart = -10;
  const ink = "#091c29",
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
  // Auxiliary views use a fixed pose so they never inherit half a blink or jump.
  const walker = layer(70, 58);
  const camp = document.querySelector("#back-pet").getContext("2d");
  let guardMad = false;
  function drawPortrait(ctx) {
    const saved = g;
    g = ctx;
    g.clearRect(0, 0, 74, 51);
    monster(
      37,
      51,
      ctx.canvas.closest('#truce, #toast[data-speaker="guard"]')
        ? "guardPortrait"
        : "portrait",
    );
    g = saved;
  }
  function updatePortraits() {
    const saved = g;
    portraits.forEach(drawPortrait);
    g = camp;
    g.clearRect(0, 0, 70, 58);
    monster(37, 46, "small");
    g = saved;
  }
  function drawGuard(mad) {
    guardMad = mad;
    const saved = g;
    g = walker;
    walker.clearRect(0, 0, 70, 58);
    monster(37, 46, "runner");
    g = saved;
    drawPortrait(document.querySelector("#truce .keeper").getContext("2d"));
  }
  function monster(x, y, view = "island", stride = 0) {
    const portrait = view === "portrait" || view === "guardPortrait",
      walking = view === "walking",
      livePet = view === "island",
      animated = livePet && !reduced();
    const guard = view === "runner" || view === "guardPortrait";
    const shade = guard ? "#bc5644" : "#27977c",
      coat = guard ? "#ff9865" : "#65dfa6",
      rim = guard ? "#ffdb9d" : "#b4fac3";
    const asleep = livePet && doze,
      mad = guard ? guardMad : getMood() === "angry" && !asleep,
      fed = !guard && getMood() === "happy" && !asleep,
      age = t - joy;
    // Draw the brows together first, then let the ears and paws settle.
    const sulkAge = animated || walking ? t - sulkStart : 1;
    const pout = mad ? 1 - Math.pow(1 - min(1, sulkAge / 0.42), 3) : 0;
    const happy = animated && fed && age < 2.6;
    // Crouch, push off, follow a single parabola, then absorb the landing.
    const u = min(1, max(0, (age - 0.32) / 0.52));
    const hop = happy && animated ? round(4 * u * (1 - u) * 9) : 0;
    const press =
      happy && animated
        ? round(
            max(0, 1 - abs(age - 0.23) / 0.1) * 2 +
              max(0, 1 - abs(age - 0.9) / 0.08) * 2,
          )
        : 0;
    const breath =
      animated && !happy ? round(0.65 * sin(t * (asleep ? 1.6 : 2.1))) : 0;
    const v = -20 + breath + press;
    const blink = animated ? abs((t % 4.9) - 4.6) : 1;
    const sides = [-1, 1];
    g.save();
    g.translate(round(x), round(y));
    if (!portrait) disk(0, 9, 17 - round(hop * 0.5), 2, "#031923aa");
    g.translate(0, -hop);
    if (!portrait) {
      // Taper the bend from the fixed root all the way to the round tip.
      const tail = animated ? sin(t * 1.85 - 0.75) * 2 : 0;
      for (const outline of [true, false])
        for (let k = 0; k <= 18; k++) {
          const a = -13 - k,
            progress = k / 18,
            b = 2 - progress * progress * (14 - tail);
          if (outline) disk(a, b, 4, 4, ink);
          else {
            disk(a, b, 3, 2, shade);
            box(a, b - 2, 1, 2, coat);
          }
        }
      disk(-31, -13 + tail, 5, 5, ink);
      disk(-31, -13 + tail, 4, 4, "#ed8c3d");
      disk(-30, -14 + tail, 3, 3, gold);
      box(-31, -16 + tail, 2, 2, cream);
      disk(0, -4, 18, 14, ink);
      disk(0, -4, 16, 12, shade);
      disk(0, -4, 14, 11, coat);
      disk(0, -1, 11, 9, "#ffc578");
      disk(0, 0, 10, 8, "#ffeab8");
      box(-4, 4, 9, 1, "#ffcd84");
      for (const i of sides) {
        const foot = i * 11 + round(i * stride * 4);
        g.save();
        g.translate(0, -round(max(0, stride * i) * 4));
        disk(foot, 6, 7, 5, ink);
        disk(foot, 6, 5, 3, shade);
        disk(foot, 5, 5, 2, coat);
        for (let j = -1; j <= 1; j++) box(foot + j * 3 - 1, 5, 2, 1, rim);
        g.restore();
      }
    }
    for (const i of sides) {
      // Short striped horns, tucked into the silhouette.
      for (let k = 0; k <= 12; k++) {
        const a = i * round(16 - k * 0.29),
          b = v - 24 + k,
          w = round(k * 0.38);
        box(a - w - 2, b, 2 * w + 5, 3, ink);
      }
      for (let k = 1; k <= 12; k++) {
        const a = i * round(16 - k * 0.29),
          b = v - 24 + k,
          w = round(k * 0.38);
        box(
          a - w,
          b,
          2 * w + 1,
          1,
          k === 7 ? "#bf6330" : k < 6 ? "#ffe397" : "#ffa44e",
        );
        if (w > 0) dot(a + w, b, cream);
      }
      // Rounded side fins. One small twitch follows a blink.
      const twitch =
        animated && !asleep && blink < 0.28 ? round(2 * sin(blink * 11)) : 0;
      for (let k = 0; k < 10; k++) {
        const b =
          v - 4 + round(k * 0.24 + (mad ? 4 * pout : twitch) * (1 - k / 10));
        box(i * (27 - k) - 1, b - 2, 3, k + 6, ink);
      }
      for (let k = 0; k < 10; k++) {
        const a = i * (27 - k),
          b =
            v - 4 + round(k * 0.24 + (mad ? 4 * pout : twitch) * (1 - k / 10));
        box(a, b, 1, k + 2, shade);
        box(a, b, 1, 2, coat);
        if (k >= 3) box(a, b + 2, 1, k - 1, "#ffaf89");
      }
    }
    const width = (j) =>
      round(
        21 * (1 - (abs(j) / 15.6) ** 2.55) ** 0.4 +
          2 * pout * max(0, 1 - abs(j - 6) / 6),
      );
    for (let j = -14; j <= 14; j++)
      box(-width(j) - 2, v + j - 2, 2 * width(j) + 5, 5, ink);
    for (let j = -14; j <= 14; j++) {
      const w = width(j);
      box(-w, v + j, 2 * w + 1, 1, j > 11 ? shade : j < -11 ? rim : coat);
      if (j >= -11 && j <= 11) {
        box(-w, v + j, 2 + max(0, j - 8), 1, guard ? "#eb7255" : "#3fbf91");
        dot(w, v + j, rim);
      }
    }
    box(-11, v - 10, 6, 2, guard ? "#fff6c3" : "#dcffce");
    box(-14, v - 8, 3, 2, rim);
    box(10, v - 9, 3, 2, guard ? "#df6349" : "#46c493");
    box(14, v - 7, 2, 2, guard ? "#df6349" : "#46c493");
    for (const i of sides) {
      const a = i * 9,
        b = v;
      disk(
        i * 15,
        b + 5,
        4 + round(pout),
        2 + round(pout),
        guard ? "#ed5e53" : mad ? "#ff907c" : "#ff9c89",
      );
      if (mad) {
        // A shallow brow leaves the eye highlights visible.
        const brow = b - 9 + round(3 * pout);
        line(a - i * 4, brow + 1, a + i * 2, brow - 1, ink, 2);
        box(a + i * 3, brow - 1, 2, 1, ink);
      }
      box(i * 15 - 2, b + 4, 1, 2, "#ffdbb0");
      box(i * 15 + 1, b + 4, 1, 2, "#ffdbb0");
      if (asleep || blink < 0.055 || happy) {
        box(a - 4, b, 9, 2, ink);
        if (happy) {
          box(a - 2, b - 2, 5, 2, ink);
          box(a - 4, b + 1, 2, 2, ink);
          box(a + 3, b + 1, 2, 2, ink);
        }
      } else {
        const ry = blink < 0.105 ? 3 : 5 - round(pout);
        disk(a, b, 4, ry, ink);
        box(a - 3, b - ry + 1, 3, 3, "#fffef2");
        box(a + 1, b + ry - 3, 2, 2, "#73bbba");
      }
    }
    if (mad) {
      // Little lower lip and the tip of a single fang.
      box(-2, v + 9, 5, 1, "#ffb399");
      box(-3, v + 6, 7, 2, ink);
      box(-4, v + 7, 2, 2, ink);
      box(3, v + 7, 2, 2, ink);
      box(1, v + 8, 2, 1, cream);
      dot(2, v + 9, cream);
    } else if (asleep) {
      box(-2, v + 7, 5, 1, ink);
    } else {
      const h = happy ? (age < 0.36 ? 3 : 6) : fed ? 6 : 4;
      box(-5, v + 5, 11, h - 1, ink);
      box(-3, v + 6, 7, h, ink);
      box(-2, v + 4 + h, 5, 2, "#ff7774");
      for (const a of [-4, 2]) {
        box(a, v + 5, 3, 2, cream);
        dot(a + 1, v + 7, "white");
      }
    }
    if (fed && !happy) {
      // A small heart-shaped freckle stays after the hop.
      heartPixel(15, v + 3, 1);
    }
    if (portrait) g.clearRect(-37, -5, 74, 7);
    for (const i of sides) {
      const a = i * (14 - round(6 * pout)) - round(i * stride * 3),
        b = portrait
          ? -5
          : -3 + breath + press - round(hop * 0.45) - round(2 * pout);
      disk(a, b, 5, 4, ink);
      disk(a, b, 4, 3, shade);
      disk(a, b - 1, 4, 2, coat);
      box(a - 2, b - 2, 3, 1, rim);
      dot(a + 2, b - 2, rim);
    }
    if (!livePet) {
      g.restore();
      return;
    }
    const thinking =
      !mad &&
      !asleep &&
      !happy &&
      (curious || t < linger || reduced() || t % 14 < 5);
    if (thought.hidden === thinking) thought.hidden = !thinking;
    if (happy) heartPixel(0, -55, 2);
    else if (thinking) {
      const b = -63 + breath;
      disk(-6, b + 18, 2, 2, yellow);
      disk(-11, b + 14, 3, 3, yellow);
      // One rounded thought bubble for both the greeting and the cookie.
      for (const [radius, color] of [
        [12, ink],
        [11, cream],
      ]) {
        disk(-34, b, radius, radius, color);
        disk(-9, b, radius, radius, color);
        box(-34, b - radius, 25, 2 * radius + 1, color);
      }
      // Pixel lettering stays sharp at the same scale as the sprite.
      for (const x of [-39, -33, -26]) box(x, b - 5, 2, 10, ink);
      box(-37, b - 1, 4, 2, ink);
      for (const y of [-5, 3]) box(-28, b + y, 6, 2, ink);
      disk(-10, b, 7, 7, "#844425");
      disk(-10, b - 1, 6, 6, "#ffb450");
      for (const [a, y] of [
        [-12, -4],
        [-7, -2],
        [-13, 1],
        [-9, 2],
      ])
        box(a, b + y, 2, 2, wood);
    }
    if (asleep) {
      for (let j = 0; j < 3; j++) {
        const n = 2 + j,
          a = 24 + j * 6,
          b = -36 - j * 6 + breath;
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
    cabinScene();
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
      g.globalAlpha = (0.43 + 0.53 * lit) * faceClearance(u, v);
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
  for (const target of [pet, thought]) {
    target.onpointerenter = (e) => {
      if (e.pointerType === "mouse") curious = true;
    };
    target.onpointerleave = () => {
      curious = false;
      linger = t + 0.38;
    };
    target.onfocus = () => {
      curious = true;
    };
    target.onblur = () => {
      curious = false;
    };
  }
  function start() {
    if ((live || trip) && !document.hidden && !reduced() && !frame)
      frame = requestAnimationFrame(loop);
  }
  function loop(now) {
    frame = 0;
    if (reduced() || (!live && !trip) || document.hidden) return;
    if (now - last >= 1000 / 32) {
      const delta = (now - last) / 1000;
      if (trip) advanceTrip(min(0.1, delta));
      if (live || trip) render(min(0.06, delta));
      last = now;
    }
    start();
  }
  function effect(key, x = 0, y = 0) {
    if (key === "angry" || key === "mood") {
      sulkStart = key === "angry" ? t : -10;
      joy = -10;
      updatePortraits();
    }
    if (key === "cookie") {
      joy = reduced() ? -10 : t;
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
  surface.parentNode.onpointermove = (e) => {
    const [x, y] = point(e);
    if (e.pointerType === "mouse") {
      mouse = (x / W - 0.5) * 9;
      tilt = (y / H - 0.5) * 4;
    }
  };
  surface.parentNode.onpointerleave = () => {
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
  document.addEventListener("visibilitychange", () => {
    last = performance.now();
    if (trip?.walking)
      trip.events.steps(
        !document.hidden,
        trip.elapsed - (trip.inward ? startWalk : duration - shutAt),
      );
    start();
  });
  document.addEventListener("motionchange", () => {
    if (reduced() && trip) finishTrip();
    render();
    start();
  });
  start();
  effect.travel = travel;
  effect.walker = walker.canvas;
  effect.guard = drawGuard;
  effect.speaker = (toast, speaker) => {
    toast.dataset.speaker = speaker;
    drawPortrait(toast.querySelector(".keeper").getContext("2d"));
  };
  drawGuard(false);
  return effect;
}
