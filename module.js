(() => {
  // All artwork is drawn locally. The same projection drives the exploded and seated views.
  const canvas = document.querySelector("#sculpture");
  const ctx = canvas.getContext("2d");
  const motion = {
    get matches() {
      return (
        document.documentElement.classList.contains("still") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    },
  };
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
    ctx.transform(
      a[0] - p[0],
      a[1] - p[1],
      b[0] - p[0],
      b[1] - p[1],
      p[0],
      p[1],
    );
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
      (a, b) =>
        top[a][1] + top[(a + 1) % 4][1] - top[b][1] - top[(b + 1) % 4][1],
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
  document.addEventListener("motionchange", () => {
    render();
    wake();
  });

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
})();
