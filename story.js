// Each page load gets a new story. No cookie debts are stored on the device.
function createStory({
  effect,
  open,
  notify,
  reduced,
  audible,
  setMood,
  wakeMonster,
  reveal,
}) {
  const $ = (s) => document.querySelector(s);
  const door = $("#door"),
    talk = $("#talk"),
    reply = $("#reply"),
    truce = $("#truce");
  const leaves = new Audio("assets/leaves.mp3"),
    shut = new Audio("assets/shut.mp3"),
    burst = new Audio("assets/burst.mp3");
  const sounds = [leaves, shut, burst];
  function stop(clip) {
    clip.pause();
    clip.currentTime = 0;
  }
  function mute() {
    sounds.forEach(stop);
  }
  function play(clip, offset = 0) {
    if (!audible() || document.hidden) return;
    stop(clip);
    if (offset) clip.currentTime = offset;
    clip.play().catch(() => {});
  }
  // Unlock the two delayed cues in the tap that starts the walk.
  function ready(clip) {
    if (
      !audible() ||
      reduced() ||
      (navigator.userActivation?.hasBeenActive &&
        !/Apple/.test(navigator.vendor))
    )
      return;
    clip.play().catch(() => {});
    clip.pause();
    clip.currentTime = 0;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) mute();
  });

  // Shuffle without replacement, including across the end of a deck.
  function deck(...lines) {
    let bag = [],
      last;
    return () => {
      if (!bag.length) bag = lines.slice();
      let index = Math.floor(Math.random() * bag.length);
      if (bag[index] === last && bag.length > 1)
        index = (index + 1) % bag.length;
      last = bag.splice(index, 1)[0];
      return last;
    };
  }
  const refusal = deck(
    "Nope. I’m mad at you. You ate the whole thing!",
    "I saw that last bite. I’m staying in here.",
    "You know what I had for dessert? Air.",
    "Go away. Even the ants got more than I did.",
    "I’m angry. The empty plate and I need a minute.",
    "No. I’m having a very private sulk.",
    "I baked that cookie. You left me the smell.",
  );
  const broken = deck(
    ["You promised last time. I even wrote it down.", "I broke my promise."],
    [
      "That was my favourite bit. The one with the big chocolate chip.",
      "You can have it next time.",
    ],
    [
      "I saved a spot for you by the fire. You saved me crumbs.",
      "I owe you a whole batch.",
    ],
    [
      "Do you know how hard it is to bake with these tiny paws?",
      "I’ll help you bake.",
    ],
    [
      "I had my little glass of milk ready and everything.",
      "Let’s get a fresh one.",
    ],
  );
  const bargain = deck(
    ["What if there’s only one cookie left?", "We’ll split it."],
    ["And who gets the bigger half?", "You do."],
    ["Even if it’s still warm from the oven?", "Especially then."],
    ["What if we both want the last chocolate chip?", "It’s yours."],
    ["And if the cookie breaks into three pieces?", "You pick first."],
    ["What about the crumbs at the bottom of the bag?", "We share those too."],
    ["What if I’m asleep when you find the cookies?", "I’ll save your half."],
    ["And if you’re really, really hungry?", "We still split it."],
  );
  const promise = deck(
    "Do you promise to always share your cookies with me?",
    "Pinky promise? A piece for me, every single time?",
    "I’ll come out if you promise to share every cookie.",
    "No more empty plates? Promise me.",
    "From here on out, we share every cookie. Deal?",
    "Paw on your heart. Will you always share?",
  );
  const apology = deck(
    "I’m sorry.",
    "That was selfish of me.",
    "I owe you an apology.",
    "My mistake. I’m sorry.",
    "Sorry, little guy.",
  );
  const stay = deck(
    "Five promises. Five broken promises. I’m done for today.",
    "I’ve put the chain on. I’m eating my cookies inside.",
    "No more deals. I’m keeping the whole batch this time.",
    "I’ve run out of second chances. Goodnight.",
  );
  const parting = deck(
    "I’m taking my plate and going home.",
    "That was my bite!",
    "Right. I’m going inside.",
    "All I wanted was one little nibble.",
    "You didn’t leave me any!",
    "Not even a crumb?",
  );
  const welcome = deck(
    "Okay. I’m holding you to that.",
    "Scoot over. I brought milk.",
    "Deal. We’ll split the next one.",
    "Friends again. Don’t forget my half.",
    "I saved you a seat.",
  );
  const outside = deck(
    "I’m out here, silly!",
    "The baker’s right outside.",
    "Nobody home. Try the little green guy.",
  );
  let visits = 0,
    phase = "outside",
    lines = [];
  const locked = () => visits > 5;
  function place(next) {
    phase = next;
    door.dataset.state = next;
    door.setAttribute(
      "aria-label",
      next === "inside"
        ? "Knock and talk to the monster"
        : next === "locked"
          ? "Knock on the locked door"
          : "Knock on the cabin door",
    );
  }
  place("outside");
  function go(inward) {
    place(inward ? "entering" : "leaving");
    wakeMonster();
    reveal();
    ready(leaves);
    if (inward) ready(shut);
    effect.travel(inward, {
      steps(walking, offset) {
        if (walking) play(leaves, offset);
        else stop(leaves);
      },
      done() {
        if (inward) {
          place(locked() ? "locked" : "inside");
          play(shut);
          notify(
            locked()
              ? "The door clicks shut for good."
              : "Knock on the cabin door.",
          );
        } else {
          place("outside");
          setMood("happy");
          notify(welcome());
        }
      },
    });
  }
  function lastBite() {
    if (phase !== "outside") return;
    visits++;
    lines = [];
    setMood("angry");
    notify(parting());
    go(true);
  }
  function say() {
    // A second knock keeps the current step, with fresh dialogue.
    const [line, action] = lines[0]();
    $("#talk-title").textContent = locked()
      ? "Door locked."
      : "Behind the door";
    $("#speech").textContent = line;
    reply.textContent = action;
    $("#promises").textContent =
      visits === 1
        ? ""
        : locked()
          ? "No more promises."
          : "Broken promises · " + (visits - 1);
    $("#promises").hidden = visits === 1;
  }
  function knock() {
    if (phase === "outside") {
      notify(outside());
      return;
    }
    if (phase !== "inside" && phase !== "locked") return;
    if (locked()) lines = [() => [stay(), "I’ll give you space."]];
    else if (!lines.length) {
      lines.push(() => [refusal(), apology()]);
      if (visits >= 2) lines.push(broken);
      for (let i = 2; i < visits; i++) lines.push(bargain);
      lines.push(() => [promise(), "I promise to always share."]);
    }
    say();
    open("talk");
  }
  reply.onclick = () => {
    if (!talk.open) return;
    lines.shift();
    if (lines.length) {
      say();
      return;
    }
    talk.close();
    if (phase === "inside") go(false);
  };
  door.onclick = knock;
  function available() {
    if (phase === "outside") return true;
    reveal();
    notify(
      phase === "locked"
        ? "The cabin is locked."
        : phase === "inside"
          ? "Knock on the door first."
          : "Wait for those little feet.",
    );
    return false;
  }
  // The trail guard has its own patience, separate from the cookie story.
  const first = deck(
    "Hey! Paws off, please.",
    "Careful! I’m counting my hops.",
    "Please don’t poke the tiny monster.",
    "Oi! That tickles. Stop.",
  );
  const second = deck(
    "Last warning. I mean it.",
    "Poke me again. I dare you.",
    "Seriously. Hands off the horns!",
    "I’m down to my very last nerve.",
  );
  const protest = deck(
    "Three pokes?! You asked for it.",
    "I warned you twice!",
    "That’s it. Star storm!",
    "You had two warnings.",
  );
  const forgiven = deck(
    "Apology accepted. Back to hopping.",
    "Okay, truce. Watch the horns next time.",
    "Friends again. No more pokes!",
    "We’re good. Now where was I?",
  );
  let touches = 0,
    frame;
  const stage = $("#barrage"),
    ctx = stage.getContext("2d");
  // Five-point pixel stars with a hot centre, growing as they fly forward.
  const starSprite = document.createElement("canvas");
  starSprite.width = starSprite.height = 15;
  const starCtx = starSprite.getContext("2d");
  const rows = [
    ".......1.......",
    "......121......",
    "......121......",
    ".....12221.....",
    ".....12321.....",
    "111112333211111",
    ".1222333332221.",
    "..12333333321..",
    "...122333221...",
    "....1223221....",
    "...122212221...",
    "...1221.1221...",
    "..1221...1221..",
    "..121.....121..",
    "..11.......11..",
  ];
  rows.forEach((row, y) =>
    [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      starCtx.fillStyle = ["", "#e4653e", "#ffb946", "#fffbc0"][pixel];
      starCtx.fillRect(x, y, 1, 1);
    }),
  );
  const volleys = 3,
    interval = 1800;
  let burstStart, lastVolley;
  function paintBurst(t) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 180, 80);
    const beat = 0.114;
    const kick =
      t < 12 * beat ? Math.round(2 * (1 - (t % beat) / beat) ** 2) : 0;
    ctx.drawImage(effect.walker, 49, 8 - kick, 78, 65);

    // The paws and concentric pixel rings share the centre of the face.
    const center = 90,
      height = 60 - kick;
    ctx.save();
    ctx.translate(center, height);
    function rect(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function ring(r, color) {
      const cut = Math.round(r * 0.45);
      for (let y = -r; y <= r; y++) {
        const w = Math.min(r, r + cut - Math.abs(y));
        rect(-w, y, w * 2 + 1, 1, color);
      }
    }
    const ink = "#071724";
    rect(-20, -7, 41, 15, ink);
    rect(-18, -5, 37, 11, "#40636b");
    rect(-18, -5, 37, 3, "#91cbbc");
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      rect(14, -4, 10, 10, ink);
      rect(16, -3, 6, 7, "#bd5745");
      rect(15, -2, 8, 5, "#ffa274");
      rect(16, -2, 4, 1, "#ffdf9c");
      rect(18, 1, 1, 2, "#dc6b4f");
      rect(21, 1, 1, 2, "#dc6b4f");
      ctx.restore();
    }
    ring(14, ink);
    ring(12, "#325260");
    ring(11, "#82c7c0");
    ring(9, ink);
    ring(8, "#de7344");
    ring(7, "#ffbc55");
    ring(5, ink);
    rect(-4, -11, 9, 2, "#c0f2ce");
    rect(-4, 10, 9, 2, "#457683");
    ctx.drawImage(starSprite, -3, -3, 7, 7);
    ctx.restore();

    // Start at the centre and accelerate out toward the viewer.
    for (let j = 0; j < 12; j++) {
      const u = (t - j * beat) / 0.54;
      if (u < 0 || u > 1) continue;
      const depth = u * (0.4 + 0.6 * u);
      const x = center + [-100, 76, -48, 100, -74, 45][j % 6] * depth;
      const y = height + [-48, -80, 26, -30, -74, 26][j % 6] * depth;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - u) * 4);
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(u * 3 + j);
      const w = 7 + depth * 60;
      ctx.drawImage(starSprite, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
  }
  function runBurst(now) {
    if (!truce.open) return;
    const elapsed = Math.max(0, now - burstStart);
    const volley = Math.floor(elapsed / interval);
    if (volley >= volleys) {
      paintBurst(2);
      return;
    }
    if (volley !== lastVolley) {
      lastVolley = volley;
      play(burst);
    }
    if (!reduced()) paintBurst((elapsed % interval) / 1000);
    frame = requestAnimationFrame(runBurst);
  }
  function halt() {
    cancelAnimationFrame(frame);
    stop(burst);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && truce.open) {
      halt();
      paintBurst(2);
    }
  });
  truce.onclose = () => {
    if (!truce.open) halt();
  };
  $("#apologize").onclick = () => {
    halt();
    touches = 0;
    effect.guard(false);
    truce.close();
    notify(forgiven(), "guard");
  };
  document.addEventListener("motionchange", () => {
    if (reduced() && truce.open) {
      halt();
      paintBurst(2);
    }
  });
  function warn() {
    if (truce.open) return;
    touches++;
    if (touches === 1) {
      notify(first(), "guard");
      return;
    }
    effect.guard(true);
    if (touches === 2) {
      notify(second(), "guard");
      return;
    }
    $("#protest").textContent = protest();
    open("truce");
    halt();
    lastVolley = -1;
    burstStart = performance.now();
    if (reduced()) paintBurst(2);
    runBurst(burstStart);
  }
  return { lastBite, available, warn, mute, home: () => phase !== "outside" };
}
