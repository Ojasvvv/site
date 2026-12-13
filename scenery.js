// Small pixel landscapes below the island. Each scene has a cached background
// and a few moving details. Coordinates are in the artwork's own pixel grid.
(() => {
  const { round, sin, cos, abs, max, min, floor, PI } = Math;
  const night = "#05191e",
    ink = "#051521",
    teal = "#114044",
    pine = "#1d685b",
    leaf = "#42a675",
    mint = "#94edac",
    butter = "#fff4be",
    gold = "#ffc263",
    orange = "#f38043",
    red = "#bc4933",
    rust = "#7f3732",
    bark = "#422531",
    timber = "#8e5136",
    wood = "#c27a43";
  const $ = (s) => document.querySelector(s);
  let g,
    seed = 981;
  function rnd(n) {
    seed = (seed * 16807) % 2147483647;
    return floor((n * seed) / 2147483647);
  }
  function box(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), w, h);
  }
  function dot(x, y, c) {
    box(x, y, 1, 1, c);
  }
  function line(x, y, u, v, c, w = 1) {
    const count = max(1, abs(x - u), abs(y - v));
    for (let i = 0; i <= count; i++)
      box(x + ((u - x) * i) / count, y + ((v - y) * i) / count, w, w, c);
  }
  function oval(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      const w = round(a * Math.sqrt(1 - (j * j) / (b * b + 0.1)));
      box(x - w, y + j, 2 * w + 1, 1, c);
    }
  }
  function light(x, y, r, c) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c.slice(0, 7) + "00");
    box(x - r, y - r, r * 2, r * 2, grad);
  }
  function star(x, y, c, n = 1) {
    box(x - n, y, n * 2 + 1, 1, c);
    box(x, y - n, 1, n * 2 + 1, c);
    dot(x, y, butter);
  }
  function pineTree(x, y, h, dark, mid, lit) {
    box(x - 1, y - h, 2, h, dark);
    for (let i = 1; i < h - 2; i++) {
      const spread = round((i * 0.23 + 1) * (1 - ((h - i) % 6) * 0.085));
      box(x - spread, y - h + i, 2 * spread + 1, 1, dark);
      box(x - spread, y - h + i, spread, 1, mid);
      if (i % 6 < 3) box(x - spread, y - h + i, 1 + rnd(2), 1, lit);
      if (i % 3 === 0) dot(x + spread + 1, y - h + i, mid);
    }
  }
  function tuft(x, y) {
    for (let k = -2; k <= 2; k++) {
      const h = 2 + rnd(5);
      line(x, y, x + 2 * k, y - h, pine, 2);
      line(x, y - 1, x + 2 * k, y - h, k % 2 ? leaf : "#247252");
      dot(x + 2 * k, y - h, mint);
    }
  }
  function caps(x, y, s = 1) {
    box(x - s, y - 4 * s, 2 * s, 4 * s, "#f9b76d");
    box(x - s, y - 2 * s, s, 2 * s, butter);
    box(x - 4 * s, y - 5 * s, 8 * s, 2 * s, red);
    box(x - 3 * s, y - 6 * s, 6 * s, 2 * s, "#f45d42");
    box(x - 2 * s, y - 7 * s, 4 * s, 2 * s, "#ff9561");
    box(x - s, y - 6 * s, s, s, butter);
    box(x + 2 * s, y - 5 * s, s, s, butter);
  }
  function lantern(x, y) {
    box(x - 2, y - 6, 5, 2, timber);
    box(x - 4, y - 4, 9, 2, bark);
    box(x - 3, y - 3, 7, 7, orange);
    box(x - 2, y - 2, 5, 5, gold);
    box(x - 1, y - 2, 3, 5, butter);
    box(x - 4, y + 4, 9, 2, bark);
    box(x - 2, y + 4, 5, 1, wood);
    light(x, y, 16, "#ffae435c");
  }
  function motes(count, w, h, base = 0) {
    const points = Array.from({ length: count }, () => [
      rnd(w),
      base + rnd(h),
      rnd(90),
    ]);
    return (t) => {
      for (const [x, y, k] of points) {
        const a = round(x + sin(k + t * 0.49) * 5),
          b = round(y + sin(k + t * 0.81) * 3);
        g.globalAlpha = 0.55 + 0.44 * sin(t * 1.6 + k);
        if (k % 5 === 0) {
          light(a, b, 6, "#cdff7175");
          star(a, b, gold);
        } else dot(a, b, k % 2 ? gold : mint);
      }
      g.globalAlpha = 1;
    };
  }
  function hills(w, y) {
    for (let i = 0; i < 3; i++) {
      let z = 0;
      for (let x = 0; x < w; x++) {
        z = z * 0.91 + rnd(3) - 1;
        const h = round(
          y + i * 6 + 6 * sin(x * 0.063 + i * 8) + 4 * sin(x * 0.115) + z,
        );
        box(x, h, 1, 40, ["#205257", "#123e47", "#0d3039"][i]);
        if (i === 0) box(x, h, 1, rnd(3), "#42817b");
        if (i > 0 && rnd(4) === 0)
          pineTree(x, h + 7, rnd(11) + 6, "#0b2d35", "#103737", "#17413c");
      }
    }
  }
  function canvas(host, w, h, cls) {
    const node = document.createElement("canvas");
    node.width = w;
    node.height = h;
    node.className = cls;
    node.setAttribute("aria-hidden", "true");
    host.append(node);
    return node;
  }
  // A single clock for all visible scenes, including the site pause switch.
  const scenes = new Map(),
    visible = new Set();
  let frame = 0,
    last = 0;
  const still = () => document.documentElement.classList.contains("still");
  function start() {
    if (!frame && visible.size && !still() && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (document.hidden || still()) return;
    if (now - last >= 50) {
      last = now;
      for (const node of visible) scenes.get(node)(now / 1000);
    }
    start();
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      start();
    },
    { rootMargin: "80px" },
  );
  document.addEventListener("motionchange", start);
  document.addEventListener("visibilitychange", start);
  function scene(host, w, h, cls, draw, label) {
    const node = canvas($(host), w, h, cls);
    let touched = -Infinity,
      reset;
    if (label) {
      const target = document.createElement("button");
      target.className = "curio " + cls;
      target.setAttribute("aria-label", label);
      node.replaceWith(target);
      node.className = "";
      target.append(node);
      target.onclick = () => {
        touched = performance.now() / 1000;
        paint(touched);
        clearTimeout(reset);
        reset = setTimeout(() => {
          if (still()) paint(touched + 3);
        }, 2700);
      };
    }
    const layer = node.cloneNode();
    g = layer.getContext("2d");
    const move = draw();
    const ctx = node.getContext("2d");
    let time = 0,
      previous = 0;
    const paint = (t) => {
      g = ctx;
      g.clearRect(0, 0, w, h);
      g.drawImage(layer, 0, 0);
      // Stop local time offscreen so the train is present on first arrival.
      if (t - previous < 0.25) time += t - previous;
      previous = t;
      g.save();
      move(time, t - touched);
      g.restore();
    };
    paint(0);
    scenes.set(node, paint);
    observer.observe(node);
  }

  // A narrow extension of the grove sky around the two lines of the name.
  scene(".hero", 208, 136, "night-sky", () => {
    for (let i = 0; i < 175; i++)
      dot(
        rnd(208),
        rnd(136),
        ["#558778", "#407575", "#84ac96", "#204552"][rnd(4)],
      );
    return (t) => {
      for (let i = 0; i < 8; i++) {
        const x = [10, 21, 35, 29, 166, 180, 195, 200][i],
          y = [83, 56, 71, 44, 54, 78, 62, 99][i];
        g.globalAlpha = 0.72 + 0.23 * sin(t * 1.9 + i * 7);
        if (i === 2 || i === 5) light(x, y, 9, "#ffc97448");
        star(x, y, i % 2 ? mint : gold, i === 2 || i === 5 ? 2 : 1);
      }
    };
  });
  // The hillside observatory, copper dome and a small ringed planet.
  scene(
    "#work .section-head",
    260,
    94,
    "lookout",
    () => {
      light(135, 60, 115, "#148b8775");
      light(178, 57, 68, "#ffb54d46");
      for (let i = 0; i < 150; i++)
        dot(rnd(260), 6 + rnd(60), ["#457e78", "#477075", "#93ccae"][rnd(3)]);
      for (let i = 0; i < 23; i++) {
        const x = rnd(260),
          y = rnd(34) + 23;
        box(x, y, 12 + rnd(18), 1, "#3c988f4a");
        box(x + 4, y - 1, 8, 1, "#55bcae35");
      }
      light(83, 27, 23, "#ffab5280");
      oval(83, 27, 9, 9, "#bb5743");
      oval(82, 25, 8, 7, orange);
      oval(81, 23, 7, 5, "#ffb75c");
      line(77, 23, 86, 20, "#ffe59c", 2);
      line(74, 28, 89, 23, gold);
      for (let x = -18; x <= 18; x++) {
        const y = 27 - x * 0.31 + Math.sqrt(1 - (x / 18) ** 2) * 3;
        dot(83 + x, y, butter);
        dot(83 + x, y + 1, orange);
        if (abs(x) > 8)
          dot(83 + x, 27 - x * 0.31 - Math.sqrt(1 - (x / 18) ** 2) * 3, mint);
      }
      hills(260, 48);
      for (let i = 0; i < 36; i++)
        pineTree(rnd(260), 82, 14 + rnd(28), night, "#103332", "#195044");
      for (let x = 0; x < 260; x++) {
        const h = round(73 + 5 * cos(x * 0.06) + cos(x * 0.21) * 2);
        box(x, h, 1, 24, night);
        box(x, h, 1, rnd(5), "#154436");
      }
      // Timber workshop and a lit clerestory below the dome.
      box(136, 42, 48, 33, bark);
      for (let i = 0; i < 6; i++) {
        box(138, 45 + i * 5, 44, 4, i % 2 ? timber : "#764330");
        for (let k = 0; k < 4; k++)
          box(139 + rnd(38), 46 + i * 5, 4, 1, "#ad623b");
      }
      for (let i = 0; i < 5; i++) {
        const x = 140 + i * 9;
        box(x, 48, 7, 15, bark);
        box(x + 1, 49, 5, 12, orange);
        box(x + 1, 50, 4, 9, gold);
        box(x + 2, 51, 2, 6, butter);
        box(x, 54, 7, 1, timber);
        light(x + 3, 55, 9, "#ffbc4f77");
      }
      for (let j = 0; j < 24; j++) {
        const w = round(Math.sqrt(24 ** 2 - j * j));
        const y = 42 - j;
        box(160 - w - 1, y, 2 * w + 3, 1, bark);
        box(160 - w, y, 2 * w + 1, 1, red);
        box(160 - w, y, w + 3, 1, orange);
        box(160 - w + 2, y, round(w * 0.33), 1, gold);
        for (const k of [-0.6, -0.15, 0.34, 0.78]) {
          box(160 + w * k, y, 2, 1, rust);
          dot(160 + w * k - 1, y, gold);
        }
      }
      for (let y of [42, 45, 63]) {
        box(132, y, 55, 3, bark);
        box(133, y, 52, 1, wood);
        box(134, y, 23, 1, gold);
      }
      // Diagonal telescope with a turquoise lens.
      line(145, 28, 122, 11, ink, 10);
      line(145, 28, 122, 11, "#336773", 7);
      line(146, 28, 123, 11, "#a5ddcd", 2);
      for (let i of [0, 3, 19])
        line(129 + i, 7 + i * 0.72, 119 + i, 21 + i * 0.72, bark, 4);
      for (let i of [0, 3, 19])
        line(129 + i, 8 + i * 0.72, 120 + i, 21 + i * 0.72, gold, 2);
      line(126, 9, 119, 19, mint, 2);
      star(120, 13, butter, 2);
      box(174, 57, 37, 18, timber);
      for (let i = 0; i < 13; i++)
        box(170 + i, 57 - i, 45 - i * 2, 1, i % 3 ? red : orange);
      box(168, 57, 48, 2, bark);
      for (let x of [178, 188, 199]) {
        box(x, 61, 8, 10, bark);
        box(x + 1, 62, 6, 8, gold);
        box(x + 3, 62, 1, 8, timber);
        box(x, 66, 8, 1, timber);
        light(x + 3, 65, 12, "#ff983977");
      }
      for (let x of [38, 52, 104, 116, 212, 227, 238])
        pineTree(x, 79, 24 + rnd(36), ink, "#104038", "#206350");
      for (let x of [122, 202]) {
        box(x, 55, 2, 21, timber);
        lantern(x, 56);
      }
      for (let i = 0; i < 28; i++) tuft(58 + rnd(168), 76 + rnd(6));
      for (let x of [91, 129, 186, 219]) caps(x, 80);
      const flies = motes(52, 250, 26, 53);
      return (t, age) => {
        flies(t);
        for (let i = 0; i < 7; i++)
          star(
            20 + i * 33,
            10 + ((i * 19) % 28),
            i % 2 ? mint : gold,
            round(1 + sin(t * 2 + i)),
          );
        // Tap the telescope for a meteor shower.
        if (age < 2.7) {
          for (let n = 0; n < 14; n++) {
            const u = still() ? 0.48 : (age - n * 0.084) / 1.48;
            if (u < 0 || u > 1) continue;
            const x = 36 + ((n * 77) % 222) - 42 * u,
              y = 1 + (n % 4) * 5 + 31 * u;
            g.globalAlpha = sin(PI * u);
            line(
              round(x),
              round(y),
              round(x + 7),
              round(y - 5),
              n % 2 ? gold : mint,
            );
            star(x, y, butter, 1);
          }
          g.globalAlpha = 1;
        }
        const u = t % 7;
        if (u < 1.6) {
          for (let i = 0; i < 30; i++) {
            g.globalAlpha = (1 - i / 30) * sin((u / 1.6) * PI);
            dot(64 - u * 41 + i, 8 + u * 18 - i * 0.42, butter);
          }
        }
      };
    },
    "Make a meteor shower",
  );
  // A sleeping ginger cat in the light of a brass reading lamp.
  scene(
    "#profile .section-head",
    220,
    83,
    "study",
    () => {
      light(116, 49, 80, "#a9703b40");
      for (let i = 0; i < 6; i++) {
        const x = 32 + i * 2;
        box(
          x,
          66 + i,
          168 - i * 4,
          1,
          [gold, wood, timber, bark, timber, bark][i],
        );
      }
      for (let k = 0; k < 50; k++)
        box(45 + rnd(139), 67 + rnd(3), 2 + rnd(5), 1, timber);
      // Desk lamp
      oval(81, 64, 14, 2, bark);
      oval(81, 63, 12, 2, wood);
      box(72, 62, 15, 1, gold);
      line(79, 61, 67, 35, bark, 5);
      line(67, 35, 98, 16, bark, 5);
      line(79, 61, 67, 35, gold, 2);
      line(67, 35, 98, 16, gold, 2);
      for (let [x, y] of [
        [68, 36],
        [98, 17],
      ]) {
        oval(x, y, 4, 4, timber);
        oval(x, y, 3, 3, gold);
        dot(x, y, ink);
      }
      for (let i = 0; i < 17; i++) {
        const w = 5 + floor(i * 0.6);
        box(104 - w, 16 + i, w * 2, 1, red);
        box(104 - w + 1, 16 + i, w, 1, orange);
        box(104 - w + 3, 16 + i, 3, 1, gold);
      }
      oval(104, 33, 6, 5, gold);
      oval(104, 33, 4, 4, butter);
      box(88, 31, 32, 3, rust);
      box(88, 31, 32, 2, gold);
      for (let i = 0; i < 32; i++)
        box(90 - i * 0.44, 34 + i, 28 + round(i * 0.88), 1, "#ffca5026");
      light(104, 35, 39, "#ffb93c91");
      // Well-read books with ribbons and worn corners
      const book = (x, y, w, c, b) => {
        box(x - 1, y - 1, w + 2, 9, bark);
        box(x, y, w, 7, c);
        box(x + 6, y + 1, w - 7, 5, "#ffcf84");
        box(x + 6, y + 1, w - 9, 2, butter);
        box(x + 2, y, 2, 6, b);
        box(x, y, w, 1, b);
        box(x + w - 9, y + 4, 3, 6, c);
        dot(x + w - 8, y + 9, night);
      };
      book(124, 59, 45, red, orange);
      book(127, 51, 44, pine, mint);
      book(122, 43, 43, wood, gold);
      // Plant
      box(40, 54, 14, 11, red);
      box(38, 51, 18, 5, orange);
      box(38, 51, 18, 2, gold);
      box(42, 57, 4, 6, orange);
      for (let i = 0; i < 7; i++) {
        let x = 33 + i * 5,
          y = 33 + abs(3 - i) * 4 + rnd(4);
        line(47, 50, x, y, pine, 2);
        oval(x, y, 4, 3, pine);
        oval(x - 1, y - 1, 3, 2, leaf);
        box(x - 3, y - 2, 3, 1, mint);
      }
      // Tea
      oval(178, 60, 5, 5, wood);
      oval(178, 60, 3, 3, night);
      box(180, 53, 12, 13, timber);
      box(180, 53, 10, 12, orange);
      box(180, 54, 2, 9, gold);
      box(179, 53, 14, 2, butter);
      star(185, 59, butter);
      const flies = motes(18, 210, 54, 12);
      return (t, age) => {
        flies(t);
        const rise = round(sin(t * 2) * 0.7);
        oval(119, 55 + rise, 23, 10, bark);
        oval(119, 55 + rise, 22, 9, orange);
        oval(114, 53 + rise, 15, 7, "#ffad50");
        for (let i = 0; i < 3; i++) box(115 + i * 6, 46 + rise + i, 3, 4, red);
        for (let i = 0; i < 18; i++) {
          const y = 60 - i * 0.17 + cos(i * 0.3 + t * 1.4) * 1.5;
          oval(134 - i, y, 4, 3, i > 14 ? butter : i % 7 > 3 ? red : "#e36330");
        }
        for (let s of [-1, 1]) {
          for (let j = 0; j < 9; j++) {
            box(101 + s * 8 - floor(j / 2), 42 + j, j + 2, 1, orange);
            if (j >= 3)
              box(102 + s * 8 - floor(j / 3), 43 + j, floor(j * 0.65), 1, red);
          }
        }
        oval(102, 55, 13, 9, orange);
        oval(101, 55, 12, 8, "#ffae52");
        for (let x of [97, 106]) {
          if (age < 2.4) {
            oval(x, 54, 2, 3, ink);
            box(x - 1, 52, 2, 2, butter);
          } else {
            box(x - 2, 55, 5, 1, bark);
            dot(x - 2, 54, bark);
            dot(x + 2, 54, bark);
          }
          oval(x, 63, 4, 2, butter);
        }
        oval(101, 59, 5, 2, butter);
        box(100, 57, 3, 2, red);
        for (let i = 0; i < 3; i++) box(97 + i * 4, 47, 2, 3, red);
        for (let i = 0; i < 14; i++) {
          g.globalAlpha = 0.6 - i * 0.04;
          box(185 + 2 * sin(i * 0.48 + t * 3), 51 - i, 2, 1, butter);
        }
        g.globalAlpha = 1;
        if (age < 2.4) {
          for (let n = 0; n < 3; n++) {
            const u = still() ? 0.6 : (age - n * 0.34) / 1.72;
            if (u < 0 || u > 1) continue;
            const x = 128 + n * 13 + sin(u * 4) * 2,
              y = 41 - u * 26 - n * 2;
            g.globalAlpha = sin(PI * u);
            for (let j = 0; j < 5; j++)
              box(x - 4 + j, y + j, 9 - 2 * j, 1, "#ff7061");
            for (let k of [-3, 1]) box(x + k, y - 2, 3, 2, "#ff8571");
            dot(x - 2, y - 1, butter);
          }
          return;
        }
        for (let n = 0; n < 2; n++) {
          const u = (t * 0.34 + n * 0.5) % 1;
          const x = 144 + sin(u * 7) * 3,
            y = 40 - 25 * u;
          g.globalAlpha = sin(u * PI);
          box(x, y, 5, 1, gold);
          line(round(x + 4), round(y), round(x), round(y + 4), gold);
          box(x, y + 4, 5, 1, gold);
        }
      };
    },
    "Pet the sleeping cat",
  );

  // Brass trophy on the hackathon list.
  g = canvas(
    $("#profile .profile-grid > div:last-child h3"),
    28,
    24,
    "trophy",
  ).getContext("2d");
  for (let side of [-1, 1]) {
    oval(14 + side * 7, 8, 4, 4, wood);
    oval(14 + side * 7, 8, 3, 3, "#0a2427");
  }
  box(12, 13, 5, 6, wood);
  box(13, 13, 2, 6, gold);
  box(8, 19, 13, 4, bark);
  box(9, 18, 11, 3, wood);
  box(11, 19, 7, 1, butter);
  oval(14, 9, 6, 6, orange);
  box(8, 4, 13, 6, gold);
  box(8, 6, 10, 5, gold);
  box(7, 3, 15, 2, butter);
  box(10, 6, 2, 5, butter);
  star(23, 2, gold);
  star(4, 16, mint);

  // Festoon lights hanging between the two sections.
  scene("#experience .section-head", 520, 28, "festoon", () => {
    const height = (x) => 3 + round(sin((PI * (x % 260)) / 260) * 14);
    for (let x = 0; x < 520; x++) dot(x, height(x), "#33615a");
    return (t) => {
      for (let j = 0; j < 20; j++) {
        const x = 13 + 26 * j,
          y = height(x);
        box(x, y, 1, 3, wood);
        const col = [gold, mint, "#ff865c", gold][j % 4];
        box(x - 1, y + 3, 3, 3, col);
        dot(x, y + 6, col);
        dot(x, y + 4, butter);
        g.globalAlpha = 0.57 + 0.33 * sin(j + t * 1.9);
        light(x, y + 4, 9, col + "8a");
        g.globalAlpha = 1;
      }
    };
  });

  // Night train on the viaduct. Trees on the near bank hide both ends.
  scene("#experience", 640, 113, "crossing", () => {
    const w = 640;
    light(307, 110, 147, "#298d7966");
    light(407, 60, 62, "#f7b76034");
    hills(w, 57);
    for (let i = 0; i < 70; i++) dot(rnd(w), 15 + rnd(39), "#78a897");
    // Stone arches
    for (let x = 0; x < w; x++) {
      const dx = abs((x % 50) - 25),
        h = dx < 21 ? 27 - round(Math.sqrt(441 - dx * dx)) : 54;
      box(x, 64, 1, h, "#12323a");
      box(x, 64 + h, 1, 4, "#285053");
      box(x, 65 + h, 1, 2, "#1e4147");
    }
    for (let i = 0; i < 300; i++)
      box(rnd(w), 65 + rnd(5), rnd(6) + 1, 1, "#205054");
    for (let x = 0; x < w; x += 50) {
      box(x - 4, 65, 9, 44, "#163740");
      box(x - 3, 66, 2, 39, "#295056");
      box(x - 6, 66, 13, 3, "#386665");
      box(x - 6, 70, 13, 1, ink);
      box(x - 6, 81, 13, 3, teal);
      if (x % 100 === 0) {
        lantern(x, 77);
        light(x, 77, 21, "#ff9c3d44");
      }
    }
    box(0, 61, w, 4, ink);
    box(0, 61, w, 1, "#47857a");
    for (let i = 0; i < w; i += 5) box(i, 63, 3, 1, wood);
    const front = g.canvas.cloneNode();
    const back = g;
    g = front.getContext("2d");
    for (let x = 0; x < w; x++) {
      const y = round(96 + 5 * cos(x * 0.05) - 30 * (abs(x - 320) / 320) ** 4);
      box(x, y, 1, 60, night);
      if (x % 5 === 0) {
        const h = round(7 + rnd(15) + max(0, abs(x - 326) - 185) * 0.28);
        pineTree(x, y + 4, h, night, "#092729", "#0d3934");
      }
      if (x % 9 === 0) dot(x, y + 3, gold);
    }
    g = back;
    const flies = motes(64, w, 50, 47);
    return (t) => {
      const x = round(((t * 37 + 384) % 880) - 28);
      g.save();
      g.translate(x, 39);
      for (let i = 0; i < 14; i++) {
        const u = (i / 14 + t * 0.46) % 1;
        g.globalAlpha = (1 - u) * 0.45;
        oval(
          -7 - u * 55,
          3 - 24 * u + 2 * sin(u * 18 + t),
          3 + floor(u * 7),
          3 + floor(u * 3),
          "#aed2be",
        );
      }
      g.globalAlpha = 1;
      // Glowing carriage windows and a red engine.
      for (let k = 0; k < 4; k++) {
        const a = -34 - k * 39;
        box(a - 38, 5, 38, 14, ink);
        box(a - 37, 6, 36, 11, k % 2 ? red : "#ab4836");
        box(a - 36, 3, 34, 3, "#25605d");
        box(a - 36, 3, 34, 1, "#55927f");
        for (let i = 0; i < 6; i++) {
          box(a - 35 + i * 6, 7, 4, 6, bark);
          box(a - 35 + i * 6, 8, 4, 4, gold);
          box(a - 35 + i * 6, 8, 3, 2, butter);
        }
        box(a - 37, 14, 36, 1, gold);
        for (let z of [a - 31, a - 7]) oval(z, 19, 3, 2, ink);
      }
      box(-34, 3, 14, 15, red);
      box(-36, 2, 18, 2, ink);
      box(-35, 1, 16, 1, orange);
      box(-31, 5, 8, 7, bark);
      box(-30, 6, 6, 5, gold);
      box(-28, 6, 1, 5, timber);
      box(-10, 2, 5, 7, ink);
      box(-11, 1, 7, 2, wood);
      box(-21, 7, 20, 11, ink);
      box(-21, 8, 18, 4, "#306166");
      for (let a of [-20, -13, -5]) box(a, 7, 2, 10, wood);
      box(-34, 15, 36, 3, orange);
      for (let a of [-28, -17, -7]) {
        oval(a, 18, 4, 4, ink);
        oval(a, 18, 3, 3, timber);
        oval(a, 18, 2, 2, bark);
        dot(a + 2 * sin(t * 10), 18 + 2 * cos(t * 10), gold);
      }
      for (let i = 0; i < 31; i++) {
        g.globalAlpha = 0.34 * (1 - i / 31);
        box(i, 10 - i * 0.19, 1, 3 + round(i * 0.45), gold);
      }
      g.globalAlpha = 1;
      light(0, 11, 15, "#ffb64396");
      box(-2, 10, 3, 4, butter);
      g.restore();
      g.drawImage(front, 0, 0);
      flies(t);
    };
  });
  // A warm patch of light in the woods around the chess study.
  scene(".chess", 480, 220, "glade", () => {
    light(104, 192, 155, "#178e6b42");
    light(422, 90, 127, "#2695823c");
    for (let i = 0; i < 76; i++) {
      const x = rnd(480);
      pineTree(x, 220, 25 + rnd(88), night, "#0c2929", "#103631");
    }
    for (let x of [0, 474]) {
      pineTree(x, 220, 190, ink, night, "#123c32");
    }
    for (let i = 0; i < 140; i++) tuft(rnd(480), 216 + rnd(7));
    for (let x of [14, 30, 99, 118, 209, 280, 384, 428, 451])
      caps(x, 215, 1 + rnd(2));
    const fire = motes(110, 480, 200, 10);
    return (t) => {
      g.beginPath();
      g.rect(0, 0, 480, 220);
      g.rect(17, 38, 218, 151);
      g.clip("evenodd");
      fire(t);
    };
  });
  function ivy(x, y, n) {
    for (let i = 0; i < n; i++) {
      const h = y + i * 3,
        a = x + round(sin(i * 0.7) * 2),
        s = i % 2 ? 1 : -1;
      box(a, h, 2, 4, pine);
      box(a + s * 2 - 1, h + 1, 4, 4, leaf);
      box(a + s * 4 - 1, h, 3, 3, pine);
      dot(a + 2 * s, h + 1, mint);
    }
  }
  document.querySelectorAll(".art,.chess").forEach((node, i) => {
    for (const corner of ["north", "south"]) {
      const canvasEl = canvas(node, 52, 38, "bracket " + corner);
      g = canvasEl.getContext("2d");
      const k = i % 2 ? mint : gold;
      box(6, 6, 34, 3, bark);
      box(6, 6, 3, 25, bark);
      box(7, 6, 32, 2, k);
      box(6, 6, 2, 24, k);
      box(4, 4, 9, 9, ink);
      box(5, 5, 7, 7, wood);
      box(6, 6, 5, 5, k);
      box(7, 7, 3, 3, teal);
      star(8, 8, butter);
      if (corner === "north") {
        for (let j = 0; j < 6; j++) {
          const x = 14 + j * 4;
          box(x, 3 + rnd(3), 4, 3, pine);
          box(x, 2 + rnd(3), 2, 2, j % 2 ? leaf : mint);
        }
        ivy(4, 13, 5 + (i % 3));
      }
    }
  });
  scene(".chess", 48, 68, "hanging", () => {
    ivy(34, 0, 9);
    ivy(11, 0, 4);
    return (t) => {
      const x = 24 + round(2 * sin(t * 1.4));
      line(24, 0, x, 41, timber);
      line(25, 0, x + 1, 41, wood);
      lantern(x, 46);
      light(x, 46, 21, "#ffaa334a");
    };
  });
  // A patch of grass for each keepsake.
  for (const item of document.querySelectorAll(".trinket")) {
    const ledge = document.createElement("div");
    ledge.className = "ledge";
    item.before(ledge);
    ledge.append(item);
    g = canvas(ledge, 84, 28, "sod").getContext("2d");
    for (let i = 0; i < 72; i++) {
      const h = round(4 + 11 * sin((i * PI) / 72)) + rnd(5);
      box(6 + i, 8, 1, h, ink);
      box(6 + i, 9, 1, round(h * 0.65), teal);
      box(6 + i, 7, 1, 3 + rnd(6), pine);
      box(6 + i, 6, 1, 2 + rnd(2), leaf);
      if (i % 3) dot(6 + i, 6, mint);
    }
    tuft(12, 7);
    caps(18, 8);
    tuft(69, 7);
    star(63, 3, gold);
  }
  // Mailbox and a tiny bluebird guarding a wax-sealed envelope.
  scene("#contact .section", 180, 122, "post", () => {
    light(99, 70, 70, "#1a98834f");
    for (let i = 0; i < 52; i++) dot(rnd(180), 8 + rnd(77), "#477777");
    for (let i = 0; i < 15; i++)
      pineTree(52 + rnd(80), 96, 18 + rnd(52), night, "#0b3938", "#185045");
    for (let i = 0; i < 136; i++) {
      const h = round(22 * sin((i * PI) / 136)) + rnd(6);
      box(i + 22, 88, 1, h, ink);
      box(i + 22, 88, 1, round(h * 0.7), teal);
      box(i + 22, 86, 1, rnd(9) + 3, pine);
    }
    box(92, 56, 10, 34, bark);
    box(93, 58, 7, 31, timber);
    box(94, 60, 2, 27, wood);
    line(95, 79, 116, 58, bark, 4);
    line(95, 78, 116, 57, timber, 2);
    box(68, 58, 59, 6, bark);
    box(69, 58, 57, 3, wood);
    box(69, 58, 50, 1, gold);
    // Curved tin roof
    for (let i = 0; i < 15; i++) {
      const spread = round(Math.sqrt(196 - i * i));
      box(86 - spread, 45 - i, 22 + spread * 2, 13 + i, red);
      box(86 - spread, 44 - i, 22 + spread * 2, 1, i > 9 ? orange : rust);
    }
    box(86, 32, 24, 3, "#ffa55e");
    box(84, 35, 32, 2, orange);
    box(88, 38, 33, 15, "#df5539");
    box(85, 54, 37, 2, rust);
    oval(85, 45, 14, 14, orange);
    box(71, 45, 29, 13, orange);
    oval(85, 45, 12, 12, bark);
    box(73, 45, 25, 12, bark);
    oval(85, 45, 10, 10, ink);
    box(75, 45, 20, 11, ink);
    box(108, 22, 4, 26, bark);
    box(109, 22, 2, 24, gold);
    box(110, 21, 14, 9, red);
    box(111, 21, 13, 6, "#ff6950");
    box(111, 21, 10, 1, butter);
    oval(110, 46, 4, 4, rust);
    oval(110, 46, 3, 3, gold);
    dot(110, 45, butter);
    for (let i = 0; i < 32; i++) tuft(28 + rnd(121), 88 + rnd(6));
    for (let [x, y] of [
      [53, 87],
      [66, 94],
      [132, 88],
    ]) {
      caps(x, y, 2);
      caps(x + 10, y);
    }
    box(114, 76, 8, 11, timber);
    lantern(118, 75);
    const fire = motes(34, 170, 66, 28);
    return (t) => {
      const bob = round(1.6 * sin(t * 2));
      // The envelope bobs in the opening.
      g.save();
      g.translate(78, 46 + bob);
      g.rotate(-0.14);
      box(-10, 0, 25, 15, wood);
      box(-10, 0, 25, 13, butter);
      line(-10, 0, 2, 8, wood);
      line(2, 8, 14, 0, wood);
      oval(2, 8, 3, 3, red);
      box(1, 6, 3, 2, orange);
      g.restore();
      box(61, 60, 32, 3, red);
      box(61, 59, 32, 1, orange);
      // The bird blinks and flicks its tail.
      g.save();
      g.translate(91, 23);
      line(6, 3, 18, round(-2 + sin(t * 3) * 2), teal, 4);
      line(6, 3, 18, round(-2 + sin(t * 3) * 2), "#68c8c6", 2);
      box(-3, 7, 2, 2, gold);
      box(3, 7, 2, 2, gold);
      oval(0, 0, 10, 8, ink);
      oval(0, 0, 9, 7, "#299baf");
      oval(-3, 2, 6, 5, butter);
      oval(4, 0, 5, 4, "#167287");
      box(2, -3, 6, 2, "#6bd7d5");
      oval(-4, -5, 7, 7, "#49c8ce");
      box(-7, -10, 6, 1, mint);
      box(-8, -6, 3, t % 4 > 3.8 ? 1 : 4, ink);
      if (t % 4 < 3.8) dot(-8, -6, butter);
      box(-14, -3, 5, 2, gold);
      box(-12, -1, 3, 1, orange);
      g.restore();
      fire(t);
    };
  });
})();
