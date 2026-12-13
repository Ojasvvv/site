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
  function paintBurst(elapsed) {
    const t = elapsed / 1000;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 180, 80);
    ctx.drawImage(effect.walker, 49, 10, 78, 65);
    // An oversized arcade prop, with a tiny recoil on each shot.
    const firing = t < 1.35,
      kick = firing ? Math.round(2 * Math.sin(t * 38)) : 0;
    ctx.save();
    ctx.translate(102, 57 + kick);
    function rect(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    }
    rect(-15, -8, 44, 16, "#04171d");
    rect(-13, -6, 31, 10, "#467376");
    rect(-13, -6, 32, 3, "#91cbbc");
    rect(-3, 7, 9, 7, "#06171b");
    rect(1, -4, 18, 6, "#23393f");
    rect(9, -6, 8, 11, "#ea9346");
    rect(19, -8, 13, 16, "#101b2b");
    rect(22, -6, 9, 12, "#ffb755");
    rect(24, -4, 6, 8, "#382530");
    rect(-11, -3, 6, 4, "#fbd17b");
    rect(-11, 2, 6, 4, "#6de7ae");
    ctx.restore();
    for (let j = 0; j < 12; j++) {
      const u = (t - j * 0.119) / 0.61;
      if (u < 0 || u > 1) continue;
      const x = 132 + [-106, 44, -55, 14, -131, 60][j % 6] * u;
      const y = 57 + [-38, -56, 30, -82, 8, 0][j % 6] * u;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - u) * 3);
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(u * 3 + j);
      const w = 5 + u * u * 62;
      ctx.drawImage(starSprite, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
    if (truce.open && t < 1.95 && !reduced())
      frame = requestAnimationFrame((now) => paintBurst(now - burstStart));
  }
  let burstStart = 0;
  function halt() {
    cancelAnimationFrame(frame);
    stop(burst);
  }
  truce.onclose = halt;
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
      paintBurst(2000);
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
    play(burst);
    burstStart = performance.now();
    paintBurst(reduced() ? 2000 : 0);
  }
  return { lastBite, available, warn, mute, home: () => phase !== "outside" };
}
