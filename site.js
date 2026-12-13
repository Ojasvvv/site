(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem("ok-" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  function save(key, value) {
    try {
      localStorage.setItem("ok-" + key, JSON.stringify(value));
    } catch {}
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = read("paused", false);
  const reduced = () => motion.matches || paused;
  const root = document.documentElement,
    hero = $(".hero"),
    header = $(".mast"),
    menu = $("#menu");
  let toastTimer;
  function notify(text, speaker = "island") {
    const toast = $("#toast");
    effect.speaker(toast, speaker);
    toast.querySelector("span").textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2900);
  }
  function open(id) {
    $("#toast").classList.remove("show");
    const box = document.getElementById(id);
    box.showModal();
    box.querySelector(".panel").scrollTop = 0;
  }
  for (const btn of all("[data-open]"))
    btn.onclick = () => open(btn.dataset.open);
  for (const d of all("dialog")) {
    // Keep the horns outside the scrollable panel on short screens.
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.append(...d.childNodes);
    d.append(panel);
    const close = panel.querySelector(".close");
    if (close) d.prepend(close);

    d.querySelector(".close")?.addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => {
      const b = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < b.left ||
          e.clientX > b.right ||
          e.clientY < b.top ||
          e.clientY > b.bottom)
      )
        d.close();
    });
  }
  const setMenu = (value) => menu.setAttribute("aria-expanded", String(value));
  menu.onclick = () => setMenu(menu.getAttribute("aria-expanded") !== "true");
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!header.contains(e.target)) setMenu(false);
  });
  matchMedia("(max-width:900px)").onchange = () => setMenu(false);
  $("#copy").onclick = async () => {
    const mail = $(".mail a");
    try {
      await navigator.clipboard.writeText(mail.textContent);
      notify("Email address copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(mail);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      notify("Address selected. Copy to save it.");
    }
  };
  // Drive the depth of the landscape and project prints from actual scrolling.
  const touchLayout = matchMedia("(max-width: 900px), (pointer: coarse)");
  const land = $("#parallax"),
    copy = $(".hero-copy"),
    prints = all(".art"),
    pictures = all(".art img");
  let oldY = 0,
    requested = false;
  function paint() {
    requested = false;
    const y = scrollY,
      h = hero.offsetHeight,
      range = innerHeight,
      rects = prints.map((p) => p.getBoundingClientRect());
    header.classList.toggle("solid", y > 45);
    if (Math.abs(y - oldY) > 4 || y < 80) {
      header.classList.toggle("away", y > 120 && y > oldY);
      oldY = y;
    }
    if (y <= h + 100) {
      const fixed = reduced() || touchLayout.matches;
      land.style.transform = fixed ? "" : "translateY(" + y * 0.21 + "px)";
      copy.style.translate = fixed ? "" : "0 " + y * 0.12 + "px";
      copy.style.opacity = fixed ? 1 : Math.max(0, 1 - (y / h) * 1.9);
    }
    rects.forEach((r, i) => {
      if (r.top > range || r.bottom < 0) return;
      const progress = (range - r.top) / (range + r.height);
      pictures[i].style.transform = reduced()
        ? ""
        : "scale(" + (1 + Math.max(0, 0.48 - progress) * 0.32) + ")";
    });
  }
  function request() {
    if (!requested) {
      requested = true;
      requestAnimationFrame(paint);
    }
  }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  const ease = "cubic-bezier(.23,1,.32,1)";
  const introObserver = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        introObserver.unobserve(target);
        if (reduced()) continue;
        if (target.matches("h2")) {
          target.animate(
            [
              { clipPath: "inset(0 0 100% 0)", transform: "translateY(22%)" },
              { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" },
            ],
            { duration: 780, easing: ease },
          );
        } else {
          target
            .querySelector("img")
            .animate(
              [
                { clipPath: "polygon(0 0,0 0,0 100%,0 100%)" },
                { clipPath: "polygon(0 0,115% 0,100% 100%,0 100%)" },
              ],
              { duration: 690, easing: ease },
            );
        }
      }
    },
    { threshold: 0.09 },
  );

  all(".art,main h2,footer h2").forEach((el) => introObserver.observe(el));
  for (const art of prints) {
    art.onpointermove = (e) => {
      if (reduced() || e.pointerType !== "mouse") return;
      const b = art.getBoundingClientRect(),
        x = (e.clientX - b.left) / b.width - 0.5,
        y = (e.clientY - b.top) / b.height - 0.5;
      art.style.transform =
        "perspective(1000px) rotateX(" +
        -y * 8 +
        "deg) rotateY(" +
        x * 9 +
        "deg) scale(1.02)";
    };
    art.onpointerleave = () => (art.style.transform = "");
  }
  // Passing the pointer over the name sends a short wave through the letters.
  for (const row of all("h1>span")) {
    const words = row.firstChild;
    const glyphs = [...words.textContent.trim()].map((letter, i) => {
      const glyph = document.createElement("span");
      glyph.className = "glyph";
      glyph.textContent = letter;
      return glyph;
    });
    words.replaceWith(...glyphs);
    let until = 0;
    row.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || reduced() || performance.now() < until)
        return;
      until = performance.now() + 900;
      glyphs.forEach((ch, i) =>
        ch.animate(
          [
            { transform: "translateY(0)" },
            { transform: "translateY(-.075em)" },
            { transform: "translateY(0)" },
          ],
          { duration: 440, delay: i * 43, easing: "ease-in-out" },
        ),
      );
    });
  }
  // The current visit is the lifetime of both monster stories.
  let mood = "calm";
  const effect = makeGrove($("#grove"), reduced, gift, () => mood);
  function setMood(next) {
    mood = next;
    effect(next === "angry" ? "angry" : "mood");
  }
  function motionChange() {
    root.classList.toggle("still", reduced());
    const control = $("#motion");
    control.title = motion.matches
      ? "Motion reduced by system"
      : paused
        ? "Resume motion"
        : "Pause motion";
    control.disabled = motion.matches;
    control.setAttribute("aria-label", control.title);
    control
      .querySelector("path")
      .setAttribute("d", reduced() ? "M7 5v14l11-7z" : "M8 5v14m8-14v14");
    document.dispatchEvent(new Event("motionchange"));
    paint();
  }
  motion.onchange = motionChange;
  $("#motion").onclick = () => {
    paused = !paused;
    save("paused", paused);
    motionChange();
  };
  motionChange();
  const shot = $("#shot"),
    zoom = $("#zoom-shot"),
    viewport = shot.querySelector(".panel");
  shot.prepend(zoom);
  function zoomScreenshot(expanded) {
    zoom.setAttribute("aria-pressed", String(expanded));
    viewport.scrollTop = 0;
    viewport.scrollLeft = expanded
      ? (viewport.scrollWidth - viewport.clientWidth) / 2
      : 0;
  }
  zoom.onclick = () =>
    zoomScreenshot(zoom.getAttribute("aria-pressed") !== "true");
  for (const art of prints) {
    art.onclick = () => {
      const source = art.querySelector("img"),
        img = $("#shot img");
      img.src = source.src;
      img.alt = source.alt;
      zoomScreenshot(false);
      open("shot");
    };
  }
  $("#shot img").onclick = () =>
    zoom.offsetWidth ? zoom.click() : shot.close();
  // The same grid underneath the scenery also drives the gifts and crumbs.
  function pixel(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function coin(c, x, y, r, color) {
    for (let j = -r; j <= r; j++) {
      const half = Math.round(Math.sqrt(r * r - j * j));
      pixel(c, x - half, y + j, half * 2 + 1, 1, color);
    }
  }
  function drawCookie(ctx, bites = 0) {
    ctx.clearRect(0, 0, 90, 76);
    coin(ctx, 45, 39, 29, "#301f21");
    coin(ctx, 45, 38, 27, "#bb602b");
    coin(ctx, 45, 35, 26, "#faad4c");
    coin(ctx, 45, 34, 24, "#ffce6b");
    for (const [x, y] of [
      [29, 26],
      [41, 17],
      [51, 23],
      [61, 32],
      [47, 40],
      [29, 45],
      [40, 52],
      [61, 47],
      [36, 32],
    ]) {
      coin(ctx, x, y, 3, "#9d4d2c");
      pixel(ctx, x - 3, y - 2, 5, 4, "#532b26");
      pixel(ctx, x - 2, y - 2, 2, 1, "#ac6536");
    }
    for (let j = 0; j < 51; j++) {
      const x = 45 + Math.sin(j * 3) * j * 0.45,
        y = 35 + Math.cos(j * 3) * j * 0.45;
      pixel(ctx, x, y, 2, 1, j % 2 ? "#ffed9b" : "#e09148");
    }
    const mask = [
      [60, 14, 12],
      [70, 30, 10],
      [40, 13, 13],
      [62, 45, 14],
      [29, 30, 14],
      [47, 43, 14],
      [27, 55, 14],
      [47, 65, 12],
      [18, 37, 10],
      [50, 27, 12],
    ];
    ctx.globalCompositeOperation = "destination-out";
    for (const [x, y, r] of mask.slice(0, [0, 2, 4, 6, 10][bites]))
      coin(ctx, x, y, r, "black");
    ctx.globalCompositeOperation = "source-over";
    if (bites === 4) {
      ctx.clearRect(0, 0, 90, 76);
      for (let i = 0; i < 7; i++)
        pixel(ctx, 22 + i * 6, 49 + Math.sin(i * 6.7) * 7, 3, 3, "#cc813e");
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 7; i++)
          if (
            ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"][
              j
            ][i] === "1"
          )
            pixel(ctx, 31 + i * 4, 16 + j * 4, 4, 4, "#ff9877");
    }
  }
  function animate(el, frames, ms) {
    if (!reduced()) el.animate(frames, { duration: ms, easing: ease });
  }
  function burst(el, char = "✦") {
    if (reduced()) return;
    const b = el.getBoundingClientRect();
    for (let j = 0; j < 18; j++) {
      const piece = document.createElement("b");
      piece.textContent = char;
      piece.className = "spark";
      piece.style.left = b.left + b.width / 2 + "px";
      piece.style.top = b.top + b.height / 2 + "px";
      piece.style.color = ["#ffba59", "#a5ffc2", "#fa8a66"][j % 3];
      document.body.append(piece);
      const x = Math.sin(j * 2.4) * (40 + Math.random() * 105),
        y = Math.cos(j * 2.4) * 100;
      piece.animate(
        [
          { transform: "translate(0,0)" },
          { transform: "translate(" + x + "px," + (y - 65) + "px)" },
          {
            transform: "translate(" + x * 1.4 + "px," + (y + 36) + "px)",
            opacity: 0,
          },
        ],
        {
          duration: 800 + Math.random() * 450,
          easing: "cubic-bezier(.23,1,.32,1)",
        },
      ).onfinish = () => piece.remove();
    }
  }
  // The recording has a short lead-in for the flight. Starting playback
  // in the original tap also works on mobile browsers with autoplay limits.
  const travelMs = 640;
  const crunch = new Audio("assets/bite.wav");
  crunch.preload = "auto";
  let sounds = read("crunch", true);
  const soundButton = $("#crunch");
  const sceneSound = soundButton.cloneNode(true);
  sceneSound.id = "sound";
  $(".world-tools").prepend(sceneSound);
  const story = createStory({
    effect,
    open,
    notify,
    reduced,
    audible: () => sounds,
    setMood,
    wakeMonster,
    reveal: revealMonster,
  });
  function updateSoundButton() {
    for (const button of [soundButton, sceneSound]) {
      button.setAttribute("aria-pressed", String(sounds));
      button.setAttribute("aria-label", "Sound effects");
      button.title = sounds ? "Mute sound effects" : "Enable sound effects";
    }
  }
  soundButton.onclick = sceneSound.onclick = () => {
    sounds = !sounds;
    if (!sounds) {
      crunch.pause();
      story.mute();
    }
    save("crunch", sounds);
    updateSoundButton();
  };
  updateSoundButton();
  function chomp(inFlight = false) {
    if (!sounds) return;
    crunch.pause();
    crunch.currentTime = inFlight ? 0 : travelMs / 1000;
    crunch.play().catch(() => {
      /* Muted or unavailable device. */
    });
  }
  let bites = 0,
    delivering = false;
  function revealMonster() {
    const bounds = $("#grove").getBoundingClientRect();
    const y = bounds.top + bounds.height * 0.53;
    if (y - 90 < header.offsetHeight || y + 65 > innerHeight) {
      $("#door").scrollIntoView({ block: "center", behavior: "instant" });
      land.style.transform = "";
    }
  }
  function wakeMonster() {
    if (!lights) {
      lights = true;
      effect("lights");
    }
  }
  const cookie = $("#biscuit"),
    bite = $("#eat"),
    feed = $("#feed");
  function snack() {
    if ($("dialog[open]") || delivering || !story.available()) return;
    bites = 0;
    drawCookie(cookie.getContext("2d"));
    $("#gift-title").textContent = "Here’s a cookie.";
    $("#fortune").textContent = "Save me a bite?";
    bite.textContent = "Take a bite";
    feed.hidden = false;
    open("snack");
  }
  $("#thought").onclick = $("#creature").onclick = snack;
  cookie.onclick = () => bite.click();
  bite.onclick = () => {
    if (!$("#snack").open) return;
    if (bites >= 4) return;
    chomp();
    bites++;
    drawCookie(cookie.getContext("2d"), bites);
    animate(
      cookie,
      [
        { transform: "rotate(-13deg) scale(.85)" },
        { transform: "rotate(4deg)" },
        { transform: "rotate(0deg)" },
      ],
      300,
    );
    $("#fortune").textContent = [
      "",
      "Still warm in the middle.",
      "Half for the little guy?",
      "One more bite…",
      "Just crumbs?! I wanted a bite!",
    ][bites];
    if (bites === 4) {
      $("#snack").close();
      story.lastBite();
    }
  };
  feed.onclick = () => {
    if (delivering || bites === 4 || !$("#snack").open) return;
    delivering = true;
    setMood("happy");
    chomp(!reduced());
    const source = cookie.getBoundingClientRect();
    $("#snack").close();
    const target = $("#creature");
    const bounds = target.getBoundingClientRect();
    if (bounds.top < header.offsetHeight || bounds.bottom > innerHeight)
      target.scrollIntoView({ block: "center", behavior: "instant" });
    const reward = () => {
      delivering = false;
      if (mood !== "happy") return;
      wakeMonster();
      effect("cookie");
      burst(target, "♥");
      notify("You made a friend.");
    };
    if (reduced()) {
      reward();
      return;
    }
    const dest = target.getBoundingClientRect(),
      flight = document.createElement("canvas");
    flight.width = 90;
    flight.height = 76;
    flight.getContext("2d").drawImage(cookie, 0, 0);
    flight.className = "delivery";
    document.body.append(flight);
    // Preserve the centre of the cookie at launch and land at the mouth.
    const startX = source.left + source.width / 2,
      startY = source.top + source.height / 2;
    flight.style.left = startX + "px";
    flight.style.top = startY + "px";
    flight.style.width = source.width + "px";
    const dx = dest.left + dest.width / 2 - startX,
      dy = dest.top + dest.height * 0.54 - startY;
    const arc = Math.min(88, startY * 0.38);
    const frames = Array.from({ length: 21 }, (_, i) => {
      const u = i / 20;
      return {
        transform: `translate(-50%, -50%) translate(${u * dx}px, ${u * dy - 4 * u * (1 - u) * arc}px) rotate(${u * 95}deg) scale(${1 - u * 0.88})`,
      };
    });
    const delivery = flight.animate(frames, {
      duration: travelMs,
      easing: "linear",
    });
    delivery.oncancel = delivery.onfinish = () => {
      flight.remove();
      reward();
    };
  };
  let lights = true,
    wet = false,
    splashes = 0,
    skyClicks = 0,
    marks = 0;
  function rainToggle() {
    effect("rain");
    gift("rain");
  }
  function gift(key) {
    if (key === "rain") {
      wet = !wet;
      $("#weather").setAttribute("aria-pressed", wet);
    } else if (key === "splash" && ++splashes % 3 === 0) {
      const fish = document.createElement("span");
      fish.className = "fish";
      fish.textContent = "><(((°>";
      document.body.append(fish);
      const b = $("#falls").getBoundingClientRect();
      fish.style.left = b.left - 68 + "px";
      fish.style.top = b.bottom + "px";
      if (!reduced())
        fish.animate(
          [
            { transform: "translate(0,0) rotate(-45deg)" },
            { transform: "translate(50px,-80px)" },
            { transform: "translate(100px,0) rotate(45deg)" },
          ],
          { duration: 990, easing: "ease-in-out" },
        );
      setTimeout(() => fish.remove(), 1000);
      notify("A tiny trout says hi.");
    } else if (key === "star" && ++skyClicks % 5 === 0) arcade();
  }
  $("#weather").onclick = $("#falls").onclick = rainToggle;
  $("#moon").onclick = () => {
    effect("moon");
    burst($("#moon"));
  };
  $("#lights").onclick = () => {
    if (story.home()) return;
    lights = !lights;
    effect("lights");
    notify(lights ? "Rise and shine!" : "Shhh. Tiny monster sleeping.");
  };
  $("#chimney").onclick = () => {
    effect("chimney");
    notify("Sending a little love up the chimney.");
  };
  $("#period").onclick = () => {
    effect("star", 350, 76);
    notify(
      [
        "A spare wish, just for you.",
        "Your next bug will be a missing comma.",
        "Good luck saved for a rainy day.",
      ][marks++ % 3],
    );
  };
  let hits = 0,
    timer;
  $(".brand").addEventListener("click", () => {
    clearTimeout(timer);
    timer = setTimeout(() => (hits = 0), 950);
    if (++hits === 3) {
      hits = 0;
      open("core");
    }
  });
  function openSort() {
    resetBars();
    open("sorter");
  }
  document.addEventListener("checkmate", () => {
    burst($("#board"), "♞");
    notify("The knight brought a snack.");
    setTimeout(() => {
      if (
        $("#board").getBoundingClientRect().bottom > 0 &&
        !story.home() &&
        !$("dialog[open]") &&
        $("#move-line").textContent.includes("#")
      )
        snack();
    }, 1800);
  });
  // The tree line, hiker's keepsakes and campfire are painted at the same
  // resolution as the island. Only run this scene when it is in view.
  function keepsakes() {
    const footer = $("#footer-sky"),
      shore = footer.getContext("2d"),
      items = all(".trinket");
    const P = "#fff0bc",
      Y = "#ffb95b",
      F = "#f47e58",
      G = "#86dfaa",
      M = "#2f9b82",
      B = "#14373c",
      D = "#05171f";
    items.forEach((node, index) => {
      const c = node.getContext("2d");
      const b = (x, y, w, h, col) => pixel(c, x, y, w, h, col);
      const circle = (x, y, r, col) => coin(c, x, y, r, col);
      if (index === 0) {
        for (let i = 0; i < 17; i++)
          for (const side of [-1, 1]) {
            const v = Math.round(9 - 3 * Math.sin(i * 0.15)),
              x = 28 + side * i;
            b(x, v + 5, 1, 22, F);
            b(x, v + 3, 1, 22, Y);
            b(x, v, 1, 21, P);
            if (i > 3 && i < 15)
              for (let j = 0; j < 4; j++) b(x, v + 5 + j * 3, 1, 1, "#b27e48");
          }
        b(28, 9, 1, 26, "#ce9350");
        b(36, 7, 4, 14, M);
        b(37, 8, 2, 12, G);
        b(37, 20, 2, 1, P);
      }
      if (index === 1) {
        circle(29, 23, 15, "#752f31");
        circle(28, 21, 14, "#d74b43");
        circle(26, 19, 11, F);
        for (let j = 0; j < 27; j++) {
          const u = Math.round(33 + Math.sin(j * 0.15) * 3 - j * 0.4);
          b(u, 9 + j, 2, 1, P);
          if (j % 2 === 0) b(u - 2, 9 + j, 6, 1, "#ffe59c");
        }
        b(20, 14, 5, 2, "#ffbf84");
        b(19, 16, 3, 2, "#ffbf84");
      }
      if (index === 2) {
        b(13, 7, 19, 24, F);
        b(14, 9, 15, 14, Y);
        b(13, 6, 20, 4, "#ae5833");
        b(15, 5, 16, 3, P);
        for (let j = 0; j < 11; j++) b(24, 16 + j, 9 + j, 11, F);
        b(34, 24, 11, 10, Y);
        b(42, 27, 5, 7, Y);
        b(13, 31, 34, 5, P);
        b(13, 35, 33, 2, M);
        for (let j = 0; j < 4; j++) {
          b(25 + j * 3, 13 + 3 * j, 8, 2, P);
          b(19 + j * 6, 37, 4, 1, M);
        }
      }
      if (index === 3) {
        circle(28, 21, 17, M);
        circle(28, 21, 16, B);
        circle(28, 21, 14, D);
        circle(28, 21, 12, B);
        circle(28, 21, 11, D);
        circle(28, 21, 7, F);
        circle(28, 21, 5, Y);
        circle(28, 21, 2, D);
        for (let j = 0; j < 8; j++) {
          b(15 + j, 16 - j, 3, 2, G);
          b(33 + j, 33 - j, 3, 2, M);
        }
      }
    });
    const track = document.createElement("div");
    track.className = "trail";
    track.innerHTML =
      '<canvas width="576" height="50" aria-hidden="true"></canvas><button aria-label="Poke the trail monster"></button>';
    const mascot = effect.walker;
    mascot.setAttribute("aria-hidden", "true");
    track.querySelector("button").append(mascot);
    $("#profile").before(track);
    const path = track.querySelector("canvas").getContext("2d");
    const runner = track.querySelector("button");
    runner.onclick = story.warn;
    // Each landing follows the same contour that we draw under the pines.
    const ridge = (x) =>
      35 + Math.round(Math.cos(x * 0.04) * 5 + Math.sin(x * 0.08) * 3);
    let journey;
    function crossTrail() {
      journey?.cancel();
      journey = undefined;
      if (reduced()) return;
      const scale = track.clientWidth / 576;
      const steps = Math.max(6, Math.round(track.clientWidth / 54));
      const keys = [];
      const halfWidth = runner.offsetWidth / 2,
        height = Math.min(15, runner.offsetHeight * 0.29);
      for (let step = 0; step <= steps; step++) {
        const u = step / steps,
          x = 48 + u * 480;
        const px = x * scale - halfWidth,
          py = (ridge(x) + 6 - 50) * scale;
        for (const pause of [0, 0.54]) {
          if (step === steps && pause) continue;
          keys.push({
            offset: (step + pause) / steps,
            transform: `translate(${px}px,${py}px)`,
            easing: pause ? "linear" : "ease-in-out",
          });
        }
        if (step === steps) break;
        for (let j = 1; j < 8; j++) {
          const k = j / 8,
            dx = (k * 480) / steps;
          const rise = 4 * k * (1 - k) * height;
          const y = py + (ridge(x + 480 / steps) - ridge(x)) * scale * k - rise;
          keys.push({
            offset: (step + 0.54 + 0.46 * k) / steps,
            transform: `translate(${px + dx * scale}px,${y}px)`,
          });
        }
      }
      journey = runner.animate(keys, {
        duration: steps * 1190,
        direction: "alternate",
        iterations: Infinity,
      });
    }
    new ResizeObserver(crossTrail).observe(track);
    document.addEventListener("motionchange", crossTrail);
    // A click can leave the button focused long after the pointer has left.
    runner.onpointerenter = () => journey?.pause();
    runner.onpointerleave = runner.onpointercancel = () => journey?.play();
    runner.onfocus = () => {
      if (runner.matches(":focus-visible")) journey?.pause();
    };
    runner.onblur = () => {
      if (!runner.matches(":hover")) journey?.play();
    };

    const fern = (canvas, x, y, h, color) => {
      for (let j = 0; j < h; j++) {
        const w = Math.max(0, Math.floor(j * 0.25 - (j % 6) / 2));
        pixel(canvas, x - w, y - h + j, 2 * w + 1, 1, color);
      }
    };
    for (let i = 0; i < 576; i++) {
      const h = ridge(i);
      pixel(path, i, h, 1, 36, "#0a2427");
      if (i % 3 === 0)
        fern(
          path,
          i,
          h + 3,
          Math.floor(
            (0.28 + Math.pow(Math.cos(0.023 * i), 4)) * (12 + (i % 13)),
          ),
          "#0a2427",
        );
      if (i % 19 === 0) {
        pixel(path, i, h + 6, 1, 1, G);
        pixel(path, i + 4, h + 4, 1, 3, "#408567");
        pixel(path, i + 3, h + 3, 3, 1, i % 3 ? Y : F);
        pixel(path, i + 4, h + 2, 1, 1, P);
      }
      if (i % 31 === 0) {
        pixel(path, i, h - 17, 1, 1, "#d9ff94");
        pixel(path, i + 5, h - 12, 1, 1, "#ffb56e");
      }
    }
    const backdrop = document.createElement("canvas");
    backdrop.width = 576;
    backdrop.height = 104;
    const bg = backdrop.getContext("2d");
    for (let i = 0; i < 576; i++) {
      const h =
        68 - Math.round(Math.cos(i * 0.04) * 6 + Math.sin(i * 0.08) * 4);
      pixel(bg, i, h, 1, 66, "#0d4441");
      if (i % 3 === 0) fern(bg, i, h + 3, 10 + (i % 11), "#0d4441");
      const u =
        74 + Math.round(Math.sin(i * 0.029) * 10 + 5 * Math.cos(i * 0.018));
      pixel(bg, i, u, 1, 70, D);
      if (i % 7 === 0 && (i < 355 || i > 500))
        fern(
          bg,
          i,
          u + 3,
          Math.round((1 + Math.cos(i * 0.059)) * (11 + (i % 15))),
          D,
        );
    }
    // Paint the fire separately from the fixed-aspect back-to-top sprite.

    let active = false,
      raf = 0,
      last = 0;
    function flicker(time) {
      raf = 0;
      if (time - last > 65 || reduced() || !time) {
        last = time;
        shore.clearRect(0, 0, 576, 104);
        shore.drawImage(backdrop, 0, 0);
        const t = time * 0.001;
        for (let j = 0; j < 82; j++) {
          shore.globalAlpha = 0.45 + Math.sin(j + t * 2) * 0.36;
          pixel(
            shore,
            ((j * 113) % 576) + Math.sin(j + t * 0.6) * 7,
            ((j * 47) % 58) + 13 + Math.cos(t + j) * 3,
            1,
            1,
            Y,
          );
        }
        shore.globalAlpha = 1;
        shore.save();
        shore.translate(-58, 0);
        const gradient = shore.createRadialGradient(431, 67, 3, 431, 67, 46);
        gradient.addColorStop(0, "#ff883bc9");
        gradient.addColorStop(1, "#ff7d2500");
        pixel(shore, 382, 20, 99, 87, gradient);
        for (let i = -9; i <= 9; i++) {
          const y =
            53 + Math.round(Math.abs(i) * 1.36 + Math.sin(t * 6 + i * 0.6) * 3);
          pixel(shore, 431 + i, y, 1, 74 - y, F);
          if (Math.abs(i) < 7) pixel(shore, 431 + i, y + 4, 1, 70 - y, Y);
          if (Math.abs(i) < 4) pixel(shore, 431 + i, 65 + Math.abs(i), 1, 8, P);
        }
        pixel(shore, 420, 73, 24, 3, "#884d37");
        pixel(shore, 425, 76, 20, 2, "#b8723f");

        for (let j = 0; j < 13; j++) {
          const p = (t * 0.58 + j / 13) % 1;
          pixel(
            shore,
            431 + Math.sin(j + t * 2) * 6 + p * p * 13,
            60 - p * 44,
            1,
            1,
            j % 2 ? Y : F,
          );
        }
        shore.restore();
      }
      if (active && !reduced()) raf = requestAnimationFrame(flicker);
    }
    new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      if (active && !raf) flicker(0);
    }).observe(footer);
    document.addEventListener("motionchange", () => {
      if (active && !raf) flicker(0);
    });
  }
  keepsakes();
  let bars = [],
    sortTimer;
  function resetBars() {
    clearTimeout(sortTimer);
    bars = Array.from({ length: 20 }, (_, i) => {
      const node = document.createElement("i"),
        v = (i + 1) * 5;
      node.style.height = v + "%";
      return { node, v };
    });
    for (let i = bars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bars[i], bars[j]] = [bars[j], bars[i]];
    }
    $("#bars").replaceChildren(...bars.map((b) => b.node));
    $("#sort").textContent = "Sort";
  }
  $("#sorter").onclose = () => clearTimeout(sortTimer);
  $("#sort").onclick = () => {
    if ($("#sort").textContent !== "Sort") {
      resetBars();
      return;
    }
    $("#sort").textContent = "Shuffle";
    const width = bars[1].node.offsetLeft - bars[0].node.offsetLeft;
    let i = 1;
    function step() {
      const item = bars[i];
      let j = i;
      while (j > 0 && bars[j - 1].v > item.v) {
        bars[j] = bars[j - 1];
        j--;
      }
      bars[j] = item;
      bars.forEach(({ node }, idx) => {
        node.style.background = idx <= i ? "#8ff0ce" : "";
        node.style.transform =
          "translateX(" +
          (idx - [...node.parentNode.children].indexOf(node)) * width +
          "px)";
      });

      if (++i < bars.length) {
        if (reduced()) step();
        else sortTimer = setTimeout(step, 230);
      }
    }
    step();
  };
  const game = $("#game"),
    star = $("#catch"),
    scoreline = $("#score");
  let gameTimer, points, round;
  function arcade() {
    open("game");
    points = 0;
    round = 0;
    scoreline.textContent = "Catch 10 stars before they slip away.";
    star.hidden = true;
    $("#start").hidden = false;
    $("#start").textContent = "Play";
  }
  game.onclose = () => clearTimeout(gameTimer);
  function place() {
    clearTimeout(gameTimer);
    if (round === 10) {
      const best = Math.max(points, read("best", 0));
      save("best", best);
      scoreline.textContent = "Score " + points + "/10 · Best " + best + "/10";
      $("#start").textContent = "Play again";
      $("#start").hidden = false;
      star.hidden = true;
      return;
    }
    star.hidden = false;
    round++;
    scoreline.textContent = "Star " + round + "/10 · Caught " + points;
    star.style.left = Math.random() * 82 + "%";
    star.style.top = Math.random() * 74 + "%";
    star.focus({ preventScroll: true });
    if (!reduced()) gameTimer = setTimeout(place, 1700 - round * 85);
  }
  $("#start").onclick = () => {
    points = round = 0;
    $("#start").hidden = true;
    place();
  };
  star.onclick = () => {
    points++;

    place();
  };
  let keys = "";
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
    if (e.ctrlKey || e.altKey || e.metaKey || $("dialog[open]") || e.repeat)
      return;
    keys = (
      keys +
      ({ ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r" }[
        e.key
      ] || e.key.toLowerCase())
    ).slice(-10);
    if (keys === "uuddlrlrba") {
      arcade();
      return;
    }
  });
  const dialog = document.querySelector("#palette"),
    query = document.querySelector("#query"),
    results = document.querySelector("#results");
  const destinations = [...document.querySelectorAll(".project")].map((el) => [
    el.querySelector("h3").textContent.trim(),
    el,
  ]);
  for (const [label, id] of [
    ["Selected work", "work"],
    ["Profile", "profile"],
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

        el.tabIndex = -1;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: "start" });
      };
      results.append(link);
    }
    const code = {
      cookie: snack,
      stars: arcade,
      sort: openSort,
      chip: () => open("core"),
      rain: () => {
        $("#top").scrollIntoView();
        rainToggle();
      },
    }[query.value.toLowerCase().trim()];
    if (
      typeof code === "function" &&
      ["cookie", "stars", "chip", "rain", "sort"].includes(
        query.value.toLowerCase().trim(),
      )
    ) {
      const entry = document.createElement("button");
      entry.textContent = "✦ " + query.value.trim();
      entry.onclick = () => {
        dialog.close();
        code();
      };
      results.append(entry);
    } else if (!matches.length)
      results.textContent = "No matches. Try another project or section.";
  }
  function openMenu() {
    if (document.querySelector("dialog[open]")) return;
    query.value = "";
    listResults();
    open("palette");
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
})();
