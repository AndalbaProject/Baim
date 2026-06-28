/* ============================================================
   for you ♡ • interaksi
   ============================================================ */
const CONFIG = {
  // password = tanggal lahir, 6 digit (04-07-2011)
  password: "280610",
};

/* ============================================================
   CHARACTER BUILDER — setiap mood menggunakan foto figurine
   ============================================================ */
const MOOD_PHOTOS = {
  normal: "foto2.png",   // coffee boy — chill, santai
  curious: "foto4.png",  // beanie girl — curious, tertanya-tanya
  happy: "foto5.png",    // bear boy — happy, excited!
  angry: "foto1.png",    // red hood TNT — marah!
  arms: "foto3.png",     // box monster — tangan ke atas!
};

function buildCat(mood) {
  const photo = MOOD_PHOTOS[mood] || MOOD_PHOTOS.normal;
  const cls = mood === "arms" ? "cat happy-arms" : "cat";
  return `<img class="${cls}" src="${photo}" alt="" draggable="false" />`;
}

document.querySelectorAll(".cat-wrap[data-cat]").forEach((wrap) => {
  wrap.insertAdjacentHTML("afterbegin", buildCat(wrap.dataset.cat));
});

/* tap karakter -> mantul */
document.addEventListener("click", (e) => {
  const cat = e.target.closest(".cat");
  if (!cat) return;
  cat.classList.remove("boing");
  void cat.offsetWidth;
  cat.classList.add("boing");
  spawnHearts(6);
  setTimeout(() => cat.classList.remove("boing"), 560);
});

/* ---------- background music (intro screens) ---------- */
const bgm = document.getElementById("bgm");
const musicToggle = document.getElementById("musicToggle");

function tryPlayMusic() {
  bgm.volume = 0.5;
  bgm.play()
    .then(() => musicToggle.classList.add("playing"))
    .catch(() => { });
}

document.addEventListener("click", () => {
  if (bgm.paused) tryPlayMusic();
}, { once: true });

musicToggle.addEventListener("click", () => {
  if (bgm.paused) {
    bgm.play()
      .then(() => musicToggle.classList.add("playing"))
      .catch(() => { });
  } else {
    bgm.pause();
    musicToggle.classList.remove("playing");
  }
});

/* ---------- screen navigation ---------- */
const screens = document.querySelectorAll(".screen");

function showScreen(id) {
  screens.forEach((s) => {
    s.classList.toggle("active", s.dataset.screen === id);
  });
  spawnHearts(8);
  if (id === "gate") resetPin();
}

document.querySelectorAll("[data-go]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen(btn.dataset.go));
});

/* ---------- password keypad ---------- */
const pinDots = document.getElementById("pinDots");
const keypad = document.getElementById("keypad");
let pin = "";

function renderPin() {
  pinDots.querySelectorAll("span").forEach((d, i) => {
    d.classList.toggle("filled", i < pin.length);
  });
}
function resetPin() {
  pin = "";
  renderPin();
}

keypad.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const key = btn.dataset.key;

  if (key === "del") {
    pin = pin.slice(0, -1);
  } else if (pin.length < 6) {
    pin += key;
  }
  renderPin();

  if (pin.length === 6) {
    setTimeout(checkPin, 180);
  }
});

function checkPin() {
  if (pin === CONFIG.password) {
    spawnHearts(20);
    showScreen("intro");
  } else {
    pinDots.classList.add("shake");
    setTimeout(() => {
      pinDots.classList.remove("shake");
      resetPin();
    }, 500);
  }
}

/* ---------- "noo" button runs away ---------- */
const nooBtn = document.getElementById("nooBtn");
let dodges = 0;
function dodge() {
  dodges++;
  const dx = (Math.random() - 0.5) * 180;
  const dy = (Math.random() - 0.5) * 120;
  nooBtn.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 12}deg)`;
}
nooBtn.addEventListener("mouseenter", dodge);
nooBtn.addEventListener("touchstart", (e) => {
  if (dodges < 2) { e.preventDefault(); dodge(); }
});

/* ---------- floating hearts ---------- */
const heartsBg = document.getElementById("heartsBg");
const HEART_EMOJI = ["💙", "🩵", "🤍", "💛", "⭐"];

function spawnHearts(count) {
  for (let n = 0; n < count; n++) {
    const h = document.createElement("span");
    h.className = "fh";
    h.textContent = HEART_EMOJI[(Math.random() * HEART_EMOJI.length) | 0];
    h.style.left = Math.random() * 100 + "%";
    h.style.bottom = "-30px";
    h.style.fontSize = 16 + Math.random() * 18 + "px";
    h.style.animationDuration = 4 + Math.random() * 4 + "s";
    heartsBg.appendChild(h);
    setTimeout(() => h.remove(), 8500);
  }
}

setInterval(() => spawnHearts(2), 2200);
spawnHearts(6);

/* ═══════════════════════════════════════════════════════════
   OCEAN PAGE — transition, bubble canvas, playlist, garden
   ═══════════════════════════════════════════════════════════ */

document.getElementById("enterOcean").addEventListener("click", () => {
  // hide intro app, show ocean page — music keeps playing untouched
  document.getElementById("app").style.display = "none";
  document.body.classList.add("ocean-mode");

  const oceanPage = document.getElementById("ocean-page");
  oceanPage.style.display = "block";

  // start ocean systems — intro music keeps flowing, playlist stays paused
  initBubbleCanvas();
  initOceanPlaylist();
  initGarden();
  initScrollReveal();
});

/* ---------- SPACE CANVAS ---------- */
let petals = [];
let stars = [];
let shootingStars = [];
let animating = false;

function initBubbleCanvas() {
  const canvas = document.getElementById("petal-canvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    seedStars();
  }

  const STAR_COLORS = ["#ffffff", "#cfe0ff", "#aac6f5", "#e9f2fb"];

  // twinkling background stars
  function seedStars() {
    const count = Math.round((canvas.width * canvas.height) / 6000);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.3 + 0.3,
        base: Math.random() * 0.5 + 0.2,
        twspeed: Math.random() * 0.04 + 0.01,
        tphase: Math.random() * Math.PI * 2,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      });
    }
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const DUST_COLORS = [
    "rgba(170,205,245,0.6)",
    "rgba(120,170,240,0.5)",
    "rgba(207,224,255,0.55)",
    "rgba(91,155,213,0.45)",
  ];

  // floating cosmic dust (replaces bubbles)
  function createPetal() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      size: Math.random() * 2.2 + 0.6,
      speed: Math.random() * 0.7 + 0.25,
      drift: (Math.random() - 0.5) * 0.6,
      color: DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)],
      opacity: Math.random() * 0.5 + 0.25,
    };
  }

  function drawPetal(p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function createShootingStar() {
    const startX = Math.random() * canvas.width * 0.7;
    return {
      x: startX,
      y: Math.random() * canvas.height * 0.4,
      len: Math.random() * 120 + 80,
      speed: Math.random() * 6 + 7,
      angle: Math.PI / 5,
      life: 1,
    };
  }

  function drawStars(t) {
    stars.forEach((s) => {
      const tw = s.base + Math.sin(t * s.twspeed * 60 + s.tphase) * 0.25;
      ctx.globalAlpha = Math.max(0, Math.min(1, tw));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawShootingStar(s) {
    const dx = Math.cos(s.angle) * s.len;
    const dy = Math.sin(s.angle) * s.len;
    const grad = ctx.createLinearGradient(s.x, s.y, s.x - dx, s.y - dy);
    grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(207,224,255,0.8)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - dx, s.y - dy);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  let tick = 0;

  function animate() {
    if (!animating) return;
    tick += 0.016;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawStars(tick);

    // cosmic dust
    if (petals.length < 70 && Math.random() < 0.4) petals.push(createPetal());
    petals = petals.filter((p) => p.y > -30);
    petals.forEach((p) => {
      p.y -= p.speed;
      p.x += p.drift + Math.sin(p.y * 0.01) * 0.4;
      drawPetal(p);
    });

    // shooting stars (rare)
    if (shootingStars.length < 2 && Math.random() < 0.004) {
      shootingStars.push(createShootingStar());
    }
    shootingStars = shootingStars.filter((s) => s.life > 0 && s.x < canvas.width + 200);
    shootingStars.forEach((s) => {
      s.x += Math.cos(s.angle) * s.speed;
      s.y += Math.sin(s.angle) * s.speed;
      s.life -= 0.012;
      drawShootingStar(s);
    });

    requestAnimationFrame(animate);
  }

  animating = true;
  animate();
}

/* ---------- OCEAN PLAYLIST ---------- */
const playlist = [
  { title: "Iris", artist: "Goo Goo Dolls", src: "iris.mp3", emoji: "🌊" },
  { title: "Komang", artist: "Raim Laode", src: "KOMANG - RAIM LAODE LYRIC OFFICIAL.mp3", emoji: "🎂" },
  { title: "18", artist: "One Direction", src: "18.mp3", emoji: "🤍" },
];
let currentTrack = 0;
let isPlaying = false;

// preload first ocean track immediately so the transition flows with no pending
(function preloadFirstTrack() {
  const a = document.getElementById("audioPlayer");
  a.src = playlist[0].src;
  a.load();
})();

function initOceanPlaylist() {
  const audio = document.getElementById("audioPlayer");
  const trackListEl = document.getElementById("trackList");

  // render track list
  playlist.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "track-row";
    row.dataset.index = i;
    row.innerHTML = `
      <div class="track-num"><span>${i + 1}</span></div>
      <div class="track-thumb">${t.emoji}</div>
      <div class="track-meta">
        <div class="tm-title">${t.title}</div>
        <div class="tm-artist">${t.artist}</div>
      </div>
      <div class="track-play">▶</div>`;
    row.addEventListener("click", () => loadTrack(i, true));
    trackListEl.appendChild(row);
  });

  function updateHighlight() {
    document.querySelectorAll(".track-row").forEach((r) => {
      const active = Number(r.dataset.index) === currentTrack;
      r.classList.toggle("active", active);
      const play = r.querySelector(".track-play");
      if (play) play.textContent = active && isPlaying ? "⏸" : "▶";
    });
  }

  audio.addEventListener("play", () => {
    // when the user starts the playlist, stop the looping intro music
    if (!bgm.paused) { bgm.pause(); musicToggle.classList.remove("playing"); }
    isPlaying = true; updateHighlight();
  });
  audio.addEventListener("pause", () => { isPlaying = false; updateHighlight(); });
  audio.addEventListener("ended", () => nextTrack());

  window.loadTrack = function (i, autoplay, startAt) {
    currentTrack = (i + playlist.length) % playlist.length;
    const t = playlist[currentTrack];
    // only reload if the source actually changed (keeps preloaded buffer)
    if (!audio.src.endsWith(encodeURI(t.src))) {
      audio.src = t.src;
      audio.load();
    }
    if (startAt) {
      const seek = () => { audio.currentTime = startAt; };
      if (audio.readyState >= 1) seek();
      else audio.addEventListener("loadedmetadata", seek, { once: true });
    }
    if (autoplay) audio.play().catch(() => { });
    updateHighlight();
  };

  window.nextTrack = function () { loadTrack(currentTrack + 1, true); };
  window.prevTrack = function () { loadTrack(currentTrack - 1, true); };

  loadTrack(currentTrack, false);
}

/* ---------- FLOWER GARDEN ---------- */
function initGarden() {
  document.querySelectorAll(".flower-item").forEach((el) => {
    el.addEventListener("click", () => {
      document.querySelectorAll(".flower-item").forEach((f) => f.classList.remove("bloomed"));
      el.classList.add("bloomed");
      const msg = document.getElementById("garden-message");
      msg.style.opacity = "0";
      setTimeout(() => {
        msg.textContent = el.dataset.msg;
        msg.style.opacity = "1";
      }, 300);
    });
  });
}

/* ---------- SCROLL REVEAL ---------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.closest(".grid-container")
            ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
            : 0;
          setTimeout(() => entry.target.classList.add("visible"), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  elements.forEach((el) => observer.observe(el));

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach((el) => el.classList.add("visible"));
  }
}
