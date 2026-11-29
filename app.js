const finder = document.querySelector("#viewfinder");
const progress = document.querySelector("#scroll-progress");

const fireworksCanvas = document.querySelector("#fireworks");
const fireworksContext = fireworksCanvas?.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (fireworksCanvas && fireworksContext && !reduceMotion.matches) {
  const colors = ["#d9c47b", "#d56f55", "#94c99b"];
  const bursts = [];
  const burstLifetime = 1400;
  let animationFrame = 0;
  let nextBurstAt = 0;
  let lastFrameAt = 0;

  function resizeFireworks() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    fireworksCanvas.width = Math.round(window.innerWidth * ratio);
    fireworksCanvas.height = Math.round(window.innerHeight * ratio);
    fireworksContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function addBurst(now) {
    if (bursts.length >= 3) return;
    const particleCount = 28;
    const angleOffset = Math.random() * Math.PI * 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const originX = Math.random() * window.innerWidth * 0.82 + window.innerWidth * 0.09;
    const originY = Math.random() * window.innerHeight * 0.52 + window.innerHeight * 0.08;
    bursts.push({
      particles: Array.from({ length: particleCount }, (_, index) => {
        const angle = angleOffset + (index / particleCount) * Math.PI * 2;
        const speed = 0.7 + Math.random() * 1.7;
        return {
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.85,
        };
      }),
      color,
      expiresAt: now + burstLifetime,
    });
  }

  function drawFireworks(now) {
    const elapsed = Math.min((now - lastFrameAt) / 16.67, 2);
    lastFrameAt = now;
    fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

    if (now >= nextBurstAt) {
      addBurst(now);
      nextBurstAt = now + 2600 + Math.random() * 1800;
    }

    for (let index = bursts.length - 1; index >= 0; index -= 1) {
      const burst = bursts[index];
      if (now >= burst.expiresAt) {
        bursts.splice(index, 1);
        continue;
      }

      const fade = (burst.expiresAt - now) / burstLifetime;
      fireworksContext.fillStyle = burst.color;
      burst.particles.forEach((particle) => {
        particle.x += particle.vx * elapsed;
        particle.y += particle.vy * elapsed;
        particle.vy += 0.012 * elapsed;
        fireworksContext.globalAlpha = fade * particle.alpha;
        fireworksContext.beginPath();
        fireworksContext.arc(particle.x, particle.y, 1.3, 0, Math.PI * 2);
        fireworksContext.fill();
      });
    }

    fireworksContext.globalAlpha = 1;
    animationFrame = window.requestAnimationFrame(drawFireworks);
  }

  function stopFireworks() {
    window.cancelAnimationFrame(animationFrame);
    bursts.length = 0;
    fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function startFireworks() {
    if (document.hidden || reduceMotion.matches) return;
    lastFrameAt = performance.now();
    nextBurstAt = lastFrameAt + 500;
    animationFrame = window.requestAnimationFrame(drawFireworks);
  }

  resizeFireworks();
  startFireworks();
  window.addEventListener("resize", resizeFireworks);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopFireworks();
    } else {
      startFireworks();
    }
  });
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      stopFireworks();
    } else {
      startFireworks();
    }
  });
}


const soundToggle = document.querySelector("#sound-toggle");
const folkAudio   = document.querySelector("#folk-audio");
const beatCanvas  = document.querySelector("#beat-canvas");

if (soundToggle && folkAudio) {

  let audioCtx, analyser, lowpassFilter, source, beatRaf;
  let started = false;

  const BAR_COUNT = 48;
  const BAR_COLORS = [
    "#d4bd7b","#c9a85c","#e8c97a",
    "#bccd9b","#94c99b","#7bbf8a",
    "#d56f55","#c45c49","#e8836a",
    "#7ec8d4","#5ab8c8","#a0dce8",
    "#c88bd4","#b06abe","#d4a0e0",
  ];
  function pickColor(i, total) {
    return BAR_COLORS[Math.floor((i / total) * BAR_COLORS.length)];
  }

  function initAudio() {
    if (audioCtx) return;
    try {
      audioCtx  = new (window.AudioContext || window.webkitAudioContext)();
      source    = audioCtx.createMediaElementSource(folkAudio);
      analyser  = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;

      lowpassFilter = audioCtx.createBiquadFilter();
      lowpassFilter.type            = "lowpass";
      lowpassFilter.frequency.value = 18000;
      lowpassFilter.Q.value         = 0.7;

      source.connect(lowpassFilter);
      lowpassFilter.connect(analyser);
      analyser.connect(audioCtx.destination);
    } catch (e) {
      // Web Audio unavailable — visualiser won't work but audio still plays
      audioCtx = null;
      console.warn("Web Audio API unavailable:", e);
    }
  }

  function drawBeat() {
    if (!beatCanvas || !analyser) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = beatCanvas.offsetWidth;
    const H = beatCanvas.offsetHeight;
    if (beatCanvas.width !== Math.round(W * dpr) || beatCanvas.height !== Math.round(H * dpr)) {
      beatCanvas.width  = Math.round(W * dpr);
      beatCanvas.height = Math.round(H * dpr);
    }
    const ctx     = beatCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const data    = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    ctx.clearRect(0, 0, W, H);
    const gap     = 3;
    const barW    = (W - gap * (BAR_COUNT - 1)) / BAR_COUNT;
    const buckets = Math.max(1, Math.floor(data.length / BAR_COUNT));
    for (let i = 0; i < BAR_COUNT; i++) {
      let sum = 0;
      for (let b = 0; b < buckets; b++) sum += data[i * buckets + b];
      const norm  = (sum / buckets) / 255;
      const barH  = Math.max(3, norm * H * 0.95);
      const x     = i * (barW + gap);
      const y     = H - barH;
      const color = pickColor(i, BAR_COUNT);
      ctx.shadowBlur  = norm > 0.35 ? 8 + norm * 16 : 0;
      ctx.shadowColor = color;
      const grad = ctx.createLinearGradient(0, y, 0, H);
      grad.addColorStop(0, color + "ff");
      grad.addColorStop(1, color + "33");
      ctx.fillStyle = grad;
      const r = Math.min(barW / 2, 4);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, H);
      ctx.lineTo(x, H);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    beatRaf = requestAnimationFrame(drawBeat);
  }

  function startVisualiser() {
    if (!beatCanvas || reduceMotion.matches) return;
    cancelAnimationFrame(beatRaf);
    drawBeat();
  }
  function stopVisualiser() {
    cancelAnimationFrame(beatRaf);
    if (beatCanvas) {
      const ctx = beatCanvas.getContext("2d");
      ctx.clearRect(0, 0, beatCanvas.width, beatCanvas.height);
    }
  }

  const speakerLabel = document.querySelector("#speaker-label");
  const musicNudge   = document.querySelector("#music-nudge");

  function setPlaying(on) {
    soundToggle.setAttribute("aria-pressed", String(on));
    soundToggle.setAttribute("aria-label", on ? "Pause folk music" : "Play folk music");
    if (speakerLabel) speakerLabel.textContent = on ? "PAUSE" : "PLAY SONG";
    document.body.classList.toggle("is-playing", on);
    if (on) {
      startVisualiser();
      if (musicNudge) musicNudge.classList.add("is-hidden");
    } else {
      stopVisualiser();
    }
  }

  soundToggle.addEventListener("click", () => {
    if (!started) {
      // First click — user gesture — start everything
      initAudio();
      folkAudio.currentTime = 4; // start at 4s
      const resume = audioCtx ? audioCtx.resume() : Promise.resolve();
      resume.then(() => folkAudio.play())
        .then(() => {
          started = true;
          folkAudio.volume = 0.55;
          setPlaying(true);
        })
        .catch((err) => console.error("Playback blocked:", err));
      return;
    }

    // Toggle play / pause
    if (folkAudio.paused) {
      folkAudio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      folkAudio.pause();
      setPlaying(false);
    }
  });

  folkAudio.addEventListener("ended", () => setPlaying(false));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !folkAudio.paused) {
      folkAudio.pause();
      setPlaying(false);
    }
  });
}


const foodRegions = [
  {
    name: "Punjab",
    dishes: ["Sohan Halwa", "Tandoori Chicken", "Saag & makki di roti", "Halwa Puri"],
  },
  {
    name: "Sindh",
    dishes: ["Sindhi Biryani", "Sai Bhaji"],
  },
  {
    name: "Balochistan",
    dishes: ["Sajji"],
  },
  {
    name: "Khyber Pakhtunkhwa",
    dishes: ["Chapli Kebab", "Kabuli Pulao"],
  },
  {
    name: "Kashmir",
    dishes: ["Rogan Josh", "Noon Chai"],
  },
  {
    name: "Gilgit-Baltistan",
    dishes: ["Hunza Seekh Kebabs"],
  },
  {
    name: "Across Pakistan",
    dishes: [
      "Hyderabadi Dum Biryani",
      "Nihari",
      "Haleem",
      "Paya",
      "Samosa",
      "Zarda",
      "Kheer",
      "Mutton Karahi",
      "Pulao with kebab",
    ],
  },
  {
    name: "Seasonal & Street",
    dishes: [
      "Gajrela",
      "Doodh Patti Chai",
      "Chaat",
      "Lassi",
      "Phirni",
      "Sheermal",
      "Qeema Naan",
      "Mithai",
    ],
  },
];

const foodGrid = document.querySelector(".food-grid");
const cardsByName = new Map(
  [...foodGrid.querySelectorAll(".food-card")].map((card) => [
    card.querySelector(".photo-story-title").textContent.trim(),
    card,
  ]),
);

foodRegions.forEach((region) => {
  const section = document.createElement("section");
  section.className = "food-province";
  const heading = document.createElement("h3");
  heading.className = "food-province-title";
  heading.textContent = region.name;
  if (region.name === "Seasonal & Street") heading.classList.add("is-seasonal");
  const dishes = document.createElement("div");
  dishes.className = "food-province-grid";
  section.append(heading, dishes);

  region.dishes.forEach((dishName) => {
    const card = cardsByName.get(dishName);
    if (!card) {
      console.error(`Dish card not found for ${dishName}`);
      return;
    }
    dishes.append(card);
    cardsByName.delete(dishName);
  });

  foodGrid.append(section);
});

cardsByName.forEach((card, dishName) => {
  console.error(`Dish card has no province group: ${dishName}`);
});

document.querySelectorAll(".food-visual").forEach((visual) => {
  visual.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    if (window.matchMedia("(hover: none)").matches) {
      visual.classList.toggle("is-flipped");
    }
  });
});

const floatObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("scroll-float-in");
      floatObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll(".food-card").forEach((card) => floatObserver.observe(card));

let progressRafPending = false;
function updateProgress() {
  const available = document.documentElement.scrollHeight - window.innerHeight;
  const percent = available > 0 ? (window.scrollY / available) * 100 : 0;
  progress.style.transform = `scaleX(${Math.min(100, Math.max(0, percent)) / 100})`;
  progressRafPending = false;
}
function requestProgressUpdate() {
  if (!progressRafPending) {
    progressRafPending = true;
    window.requestAnimationFrame(updateProgress);
  }
}

window.addEventListener("scroll", requestProgressUpdate, { passive: true });
window.addEventListener("resize", requestProgressUpdate);
updateProgress();

if (window.matchMedia("(pointer: fine)").matches) {
  let scrollTimer;
  document.addEventListener("pointermove", (event) => {
    finder.style.setProperty("--x", `${event.clientX}px`);
    finder.style.setProperty("--y", `${event.clientY}px`);
    finder.classList.toggle("is-visible", Boolean(event.target.closest(".food")));
  });
  document.addEventListener("scroll", () => {
    document.body.classList.add("is-scrolling");
    finder.classList.add("is-visible");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      document.body.classList.remove("is-scrolling");
      const x = Number.parseFloat(finder.style.getPropertyValue("--x"));
      const y = Number.parseFloat(finder.style.getPropertyValue("--y"));
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        finder.classList.remove("is-visible");
        return;
      }
      const elementUnderPointer = document.elementFromPoint(x, y);
      finder.classList.toggle("is-visible", Boolean(elementUnderPointer?.closest(".food")));
    }, 900);
  }, { passive: true });
  document.addEventListener("pointerleave", () => {
    if (!document.body.classList.contains("is-scrolling")) finder.classList.remove("is-visible");
  });
}
