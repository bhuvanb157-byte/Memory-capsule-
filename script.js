const UNLOCK_TIME = new Date("2027-01-01T00:00:00").getTime();

const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);
let mode = "stars";
let bhProgress = 0;

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

// Interstellar Ticking & Deep Space Hum (Web Audio API)
let audioCtx = null;
let soundEnabled = false;
let droneGain = null;

function toggleSound() {
  const btn = document.getElementById("btn-sound");
  if (!soundEnabled) {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    startSpaceDrone();
    soundEnabled = true;
    btn.textContent = "Sound On • Ticking";
    btn.classList.add("active");
    playTick();
  } else {
    soundEnabled = false;
    stopSpaceDrone();
    btn.textContent = "Enable Ticking Sound";
    btn.classList.remove("active");
  }
}

function startSpaceDrone() {
  if (!audioCtx || droneGain) return;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  droneGain = audioCtx.createGain();

  osc.type = "sawtooth";
  osc.frequency.value = 55;
  filter.type = "lowpass";
  filter.frequency.value = 130;

  droneGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  droneGain.gain.exponentialRampToValueAtTime(0.07, audioCtx.currentTime + 1.5);

  osc.connect(filter);
  filter.connect(droneGain);
  droneGain.connect(audioCtx.destination);
  osc.start();
  droneGain._osc = osc;
}

function stopSpaceDrone() {
  if (droneGain && audioCtx) {
    try {
      droneGain._osc.stop();
    } catch (e) {}
    droneGain = null;
  }
}

function playTick() {
  if (!soundEnabled || !audioCtx || mode !== "blackhole") return;
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);

  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.06);
}

// Starfield
const stars = Array.from({ length: 160 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 1.5 + 0.3,
  speedY: Math.random() * 0.32 + 0.08,
  speedX: (Math.random() - 0.5) * 0.12,
  alpha: Math.random() * 0.8 + 0.15,
  twinkle: Math.random() * 0.02 + 0.005
}));

// Black Hole Orbiting Particles
const bhParticles = Array.from({ length: 90 }, () => ({
  angle: Math.random() * Math.PI * 2,
  dist: Math.random() * 110 + 68,
  speed: Math.random() * 0.015 + 0.008,
  size: Math.random() * 1.6 + 0.5
}));

// Fireworks
const rockets = [];
const particles = [];
const colors = ["#fbbf24", "#f43f5e", "#38bdf8", "#a855f7", "#34d399", "#fb923c"];

function launchRocket() {
  rockets.push({
    x: Math.random() * (width * 0.8) + width * 0.1,
    y: height,
    targetY: Math.random() * (height * 0.45) + height * 0.1,
    speed: Math.random() * 3 + 6,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(x, y, color) {
  const count = 48;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const velocity = Math.random() * 4.2 + 1.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      alpha: 1,
      color,
      decay: Math.random() * 0.015 + 0.012
    });
  }
}

function drawBlackHole() {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  if (bhProgress < 1) {
    bhProgress = Math.min(1, bhProgress + 0.006);
  }

  const cx = width / 2;
  const cy = height * 0.34;
  const scale = Math.min(width, height) / 460;
  const coreR = 54 * scale * (0.4 + 0.6 * bhProgress);

  ctx.save();
  ctx.globalAlpha = bhProgress;

  const outerGlow = ctx.createRadialGradient(cx, cy, coreR * 0.9, cx, cy, coreR * 4.2);
  outerGlow.addColorStop(0, "rgba(255, 195, 110, 0.45)");
  outerGlow.addColorStop(0.35, "rgba(217, 119, 40, 0.16)");
  outerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = outerGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR * 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);

  ctx.strokeStyle = "rgba(255, 224, 166, 0.7)";
  ctx.lineWidth = 4 * scale;
  ctx.shadowColor = "#ffb347";
  ctx.shadowBlur = 22 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, coreR * 1.14, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(235, 155, 70, 0.5)";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.arc(0, 0, coreR * 1.12, 0, Math.PI);
  ctx.stroke();

  ctx.scale(1, 0.22);
  const diskGrad = ctx.createRadialGradient(0, 0, coreR * 1.05, 0, 0, coreR * 3.5);
  diskGrad.addColorStop(0, "rgba(255, 245, 220, 0.95)");
  diskGrad.addColorStop(0.25, "rgba(255, 185, 95, 0.8)");
  diskGrad.addColorStop(0.6, "rgba(195, 95, 25, 0.35)");
  diskGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = diskGrad;
  ctx.beginPath();
  ctx.arc(0, 0, coreR * 3.5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < bhParticles.length; i++) {
    const p = bhParticles[i];
    p.angle += p.speed;
    const r = p.dist * scale;
    const px = Math.cos(p.angle) * r;
    const py = Math.sin(p.angle) * r;
    ctx.fillStyle = "rgba(255, 235, 190, 0.65)";
    ctx.beginPath();
    ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.shadowBlur = 14 * scale;
  ctx.shadowColor = "#ffcf87";
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 236, 195, 0.85)";
  ctx.lineWidth = 1.6 * scale;
  ctx.stroke();

  ctx.restore();
}

function animate() {
  requestAnimationFrame(animate);

  if (mode === "stars") {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.y -= s.speedY;
      s.x += s.speedX;
      s.alpha += s.twinkle;
      if (s.alpha > 1 || s.alpha < 0.15) s.twinkle *= -1;
      if (s.y < 0) {
        s.y = height;
        s.x = Math.random() * width;
      }
      if (s.x < 0) s.x = width;
      if (s.x > width) s.x = 0;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, " + s.alpha + ")";
      ctx.fill();
    }
  } else if (mode === "blackhole") {
    drawBlackHole();
  } else if (mode === "fireworks") {
    ctx.fillStyle = "rgba(3, 4, 7, 0.22)";
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 40; i++) {
      const s = stars[i];
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(s.x, s.y, 1.2, 1.2);
    }

    if (Math.random() < 0.07) launchRocket();

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y -= r.speed;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.fill();

      if (r.y <= r.targetY) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}
animate();

// App State & URL-Safe Encoding
let generatedShareUrl = "";
let receiverName = "";

function encodeData(obj) {
  const b64 = btoa(encodeURIComponent(JSON.stringify(obj)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeData(str) {
  try {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    return JSON.parse(decodeURIComponent(atob(b64)));
  } catch (e) {
    return null;
  }
}

const createView = document.getElementById("create-view");
const lockView = document.getElementById("lock-view");
const revealView = document.getElementById("reveal-view");
const revealActionBtn = document.getElementById("reveal-action-btn");

function resetApp() {
  window.location.href = window.location.origin + window.location.pathname;
}

function exitPreview() {
  mode = "stars";
  rockets.length = 0;
  particles.length = 0;
  revealView.classList.add("hidden");
  createView.classList.remove("hidden");
  revealActionBtn.textContent = "Send One Back";
  revealActionBtn.onclick = resetApp;
}

revealActionBtn.onclick = resetApp;

document.getElementById("btn-generate").addEventListener("click", function () {
  const from = document.getElementById("from-input").value.trim();
  const to = document.getElementById("to-input").value.trim();
  const msg = document.getElementById("msg-input").value.trim();

  if (!from || !to || !msg) {
    alert("Please enter your name, your friend's name, and your memories!");
    return;
  }

  receiverName = to;
  const encoded = encodeData({ f: from, t: to, m: msg });
  const baseUrl = window.location.origin + window.location.pathname;
  generatedShareUrl = baseUrl + "#d=" + encoded;

  document.getElementById("share-url").textContent = generatedShareUrl;
  document.getElementById("result-area").classList.remove("hidden");
});

document.getElementById("btn-whatsapp").addEventListener("click", function () {
  if (!generatedShareUrl) return;
  const msg =
    "Hey " +
    receiverName +
    ", I sealed a 2026 memory capsule for you. Open it before midnight—it unlocks when 2027 begins:\n\n" +
    generatedShareUrl;
  window.location.href = "https://wa.me" + encodeURIComponent(msg);
});

function fallbackCopy(text) {
  const temp = document.createElement("textarea");
  temp.value = text;
  temp.style.position = "fixed";
  temp.style.opacity = "0";
  document.body.appendChild(temp);
  temp.focus();
  temp.select();
  try {
    document.execCommand("copy");
    alert("Link copied!");
  } catch (err) {
    alert("Long-press the golden link above to copy it.");
  }
  document.body.removeChild(temp);
}

document.getElementById("btn-copy").addEventListener("click", function () {
  if (!generatedShareUrl) return;
  const copyBtn = document.getElementById("btn-copy");

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(generatedShareUrl)
      .then(function () {
        copyBtn.textContent = "Copied!";
        setTimeout(function () {
          copyBtn.textContent = "Copy Link";
        }, 2000);
      })
      .catch(function () {
        fallbackCopy(generatedShareUrl);
      });
  } else {
    fallbackCopy(generatedShareUrl);
  }
});

document.getElementById("btn-preview").addEventListener("click", function () {
  const from = document.getElementById("from-input").value.trim() || "You";
  const to = document.getElementById("to-input").value.trim() || "Your Friend";
  const msg =
    document.getElementById("msg-input").value.trim() ||
    "Here's to every late-night laugh, random plan, and unforgettable moment we shared in 2026. Ready for 2027 with you.";

  mode = "fireworks";
  launchRocket();
  launchRocket();

  createView.classList.add("hidden");
  revealView.classList.remove("hidden");
  document.getElementById("reveal-header").textContent = "Preview • For " + to + " from " + from;
  document.getElementById("reveal-message").textContent = msg;

  revealActionBtn.textContent = "Back to Edit";
  revealActionBtn.onclick = exitPreview;
});

document.getElementById("btn-sound").addEventListener("click", toggleSound);

document.body.addEventListener("click", function (e) {
  if (mode === "blackhole" && !soundEnabled && e.target.id !== "btn-sound") {
    toggleSound();
  }
});

function loadCapsuleFromUrl() {
  const hashStr = window.location.hash.startsWith("#d=") ? window.location.hash.slice(3) : "";
  const searchStr = new URLSearchParams(window.location.search).get("d") || "";
  const dataParam = hashStr || searchStr;

  if (!dataParam) return;

  const data = decodeData(dataParam);
  if (!data) return;

  createView.classList.add("hidden");

  function checkTime() {
    const now = Date.now();
    const diff = UNLOCK_TIME - now;

    if (diff <= 0) {
      stopSpaceDrone();
      document.body.classList.remove("void-black");
      mode = "fireworks";
      launchRocket();
      launchRocket();

      lockView.classList.add("hidden");
      revealView.classList.remove("hidden");
      document.getElementById("reveal-header").textContent = "For " + data.t + " • From " + data.f;
      document.getElementById("reveal-message").textContent = data.m;
      return true;
    } else {
      document.body.classList.add("void-black");
      mode = "blackhole";
      lockView.classList.remove("hidden");
      document.getElementById("lock-subtitle").textContent = "For " + data.t + " • Sealed by " + data.f;

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      document.getElementById("days").textContent = String(d).padStart(2, "0");
      document.getElementById("hours").textContent = String(h).padStart(2, "0");
      document.getElementById("mins").textContent = String(m).padStart(2, "0");
      document.getElementById("secs").textContent = String(s).padStart(2, "0");

      playTick();
      return false;
    }
  }

  if (!checkTime()) {
    const interval = setInterval(function () {
      if (checkTime()) clearInterval(interval);
    }, 1000);
  }
}

loadCapsuleFromUrl();
window.addEventListener("hashchange", loadCapsuleFromUrl);
