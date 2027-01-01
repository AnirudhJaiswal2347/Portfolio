const STORAGE_KEYS = {
  bestScore: "aj_f1_best_score",
  bestReaction: "aj_f1_best_reaction",
  bestLaps: "aj_f1_best_laps",
};

const OBSTACLE_LABELS = ["TLE", "BUG", "MLE", "404", "O(n²)"];

function readNumber(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

function writeNumber(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function getReactionRating(ms) {
  if (ms < 190) return "POLE PACE";
  if (ms < 250) return "F1 PRO";
  if (ms < 320) return "SHARP";
  if (ms < 450) return "SOLID";
  return "WARMING UP";
}

function playGameSfx(sfx, kind) {
  if (!sfx || !sfx.isEnabled || !sfx.isEnabled()) return;
  if (!window.AudioContext && !window.webkitAudioContext) return;

  try {
    if (!playGameSfx._ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      playGameSfx._ctx = new Ctx();
    }
    const ctx = playGameSfx._ctx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (kind) {
      case "beep":
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case "go":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
        break;
      case "steer":
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
        break;
      case "pickup":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.setValueAtTime(930, now + 0.055);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
        break;
      case "lap":
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
        break;
      case "crash":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.3);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
        osc.start(now);
        osc.stop(now + 0.33);
        break;
      case "false":
        osc.type = "square";
        osc.frequency.setValueAtTime(185, now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      default:
        break;
    }
  } catch {
    // Ignore audio errors
  }
}

export function initF1ReflexGame(prefersReducedMotion, sfx) {
  const stage = document.getElementById("f1-stage");
  const canvas = document.getElementById("f1-canvas");
  const overlay = document.getElementById("f1-overlay");
  const startBtn = document.getElementById("f1-start-btn");
  const lightsEl = document.getElementById("f1-lights");
  const lightPods = lightsEl ? Array.from(lightsEl.querySelectorAll(".f1-light-pod")) : [];

  const titleEl = document.getElementById("f1-overlay-title");
  const msgEl = document.getElementById("f1-overlay-msg");

  const reactionOut = document.getElementById("f1-stat-reaction");
  const lapOut = document.getElementById("f1-stat-lap");
  const scoreOut = document.getElementById("f1-stat-score");
  const acOut = document.getElementById("f1-stat-ac");
  const bestOut = document.getElementById("f1-stat-best");
  const bestReactionOut = document.getElementById("f1-stat-best-reaction");

  if (!stage || !canvas || !overlay || !startBtn) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Game state: idle | lights | hold | launch | racing | jumpstart | gameover
  let state = "idle";
  let rafId = null;
  let lastFrame = 0;
  let sequenceTimers = [];

  let width = 0;
  let height = 0;
  let roadLeft = 0;
  let roadWidth = 0;
  let laneWidth = 0;

  let carLane = 1; // 0, 1, 2
  let carX = 0;
  let carTargetX = 0;
  let carTilt = 0;
  let carY = 0;

  let lightsOutTime = 0;
  let reactionMs = null;
  let distance = 0;
  let lap = 1;
  let score = 0;
  let acCount = 0;
  let streak = 0;
  let speed = 360;
  let roadScroll = 0;
  let spawnTimer = 0;
  let pickupTimer = 0;
  let boostTimer = 0;
  let flashTimer = 0;
  let flashColor = "#c6ff00";
  let shakeTimer = 0;
  let lapBannerTimer = 0;
  let touchStartX = null;

  let entities = []; // { type: 'obs' | 'ac', lane, y, label, nearMissed, hit }
  let particles = []; // { x, y, vx, vy, life, maxLife, color }

  let bestScore = readNumber(STORAGE_KEYS.bestScore, 0);
  let bestReaction = readNumber(STORAGE_KEYS.bestReaction, null);
  let bestLaps = readNumber(STORAGE_KEYS.bestLaps, 0);

  function syncTelemetry() {
    if (reactionOut) {
      reactionOut.textContent = reactionMs !== null ? `${(reactionMs / 1000).toFixed(3)}s` : "—";
    }
    if (lapOut) {
      lapOut.textContent = `L${String(lap).padStart(2, "0")}`;
    }
    if (scoreOut) {
      scoreOut.textContent = String(Math.round(score));
    }
    if (acOut) {
      acOut.textContent = String(acCount);
    }
    if (bestOut) {
      bestOut.textContent = String(bestScore);
    }
    if (bestReactionOut) {
      bestReactionOut.textContent =
        bestReaction !== null ? `${(bestReaction / 1000).toFixed(3)}s` : "—";
    }
  }

  function clearSequenceTimers() {
    sequenceTimers.forEach((id) => clearTimeout(id));
    sequenceTimers = [];
  }

  function setLights(count, mode = "red") {
    lightPods.forEach((pod, idx) => {
      pod.classList.remove("is-on", "is-go");
      if (mode === "go") {
        pod.classList.add("is-go");
      } else if (idx < count) {
        pod.classList.add("is-on");
      }
    });
  }

  function showOverlay(title, msg, buttonLabel, showLights = false) {
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = msg;
    startBtn.textContent = buttonLabel;
    startBtn.hidden = !buttonLabel;
    if (lightsEl) lightsEl.hidden = !showLights;
    overlay.classList.add("is-visible");
  }

  function hideOverlay() {
    overlay.classList.remove("is-visible");
  }

  function laneCenterX(lane) {
    return roadLeft + laneWidth * (lane + 0.5);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = stage.clientWidth;
    height = stage.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    roadWidth = Math.min(width * 0.72, 460);
    if (width < 480) {
      roadWidth = width * 0.84;
    }
    roadLeft = (width - roadWidth) * 0.5;
    laneWidth = roadWidth / 3;
    carY = height - Math.min(92, Math.max(66, height * 0.18));
    carTargetX = laneCenterX(carLane);
    if (state !== "racing") {
      carX = carTargetX;
    }
    draw();
  }

  function resetRun() {
    entities = [];
    particles = [];
    carLane = 1;
    carTargetX = laneCenterX(carLane);
    carX = carTargetX;
    carTilt = 0;
    distance = 0;
    lap = 1;
    score = 0;
    acCount = 0;
    streak = 0;
    speed = 360;
    spawnTimer = 0.65;
    pickupTimer = 1.4;
    boostTimer = 0;
    flashTimer = 0;
    shakeTimer = 0;
    lapBannerTimer = 0;
    reactionMs = null;
    syncTelemetry();
    draw();
  }

  function beginStartSequence() {
    clearSequenceTimers();
    stopLoop();
    resetRun();
    state = "lights";
    setLights(0);
    showOverlay("READY", "WAIT FOR LIGHTS OUT — PRESS SPACE OR TAP", "", true);
    stage.focus({ preventScroll: true });

    const stepDelay = 560;
    for (let i = 1; i <= 5; i++) {
      sequenceTimers.push(
        setTimeout(() => {
          if (state !== "lights") return;
          setLights(i);
          playGameSfx(sfx, "beep");
          if (i === 5) {
            state = "hold";
            const holdMs = 680 + Math.random() * 1450;
            sequenceTimers.push(
              setTimeout(() => {
                if (state !== "hold") return;
                state = "launch";
                lightsOutTime = performance.now();
                setLights(0, "go");
                if (titleEl) titleEl.textContent = "LIGHTS OUT!";
                if (msgEl) msgEl.textContent = "GO! PRESS SPACE OR TAP NOW";
                playGameSfx(sfx, "go");
              }, holdMs)
            );
          }
        }, i * stepDelay)
      );
    }
  }

  function triggerJumpStart() {
    clearSequenceTimers();
    state = "jumpstart";
    setLights(5);
    playGameSfx(sfx, "false");
    showOverlay(
      "JUMP START",
      "Moved before lights out. Resetting on your call.",
      "TRY AGAIN",
      true
    );
  }

  function handleLaunchReaction() {
    reactionMs = Math.max(0, Math.round(performance.now() - lightsOutTime));
    const rating = getReactionRating(reactionMs);

    if (bestReaction === null || reactionMs < bestReaction) {
      bestReaction = reactionMs;
      writeNumber(STORAGE_KEYS.bestReaction, bestReaction);
    }
    syncTelemetry();

    state = "racing";
    hideOverlay();
    boostTimer = reactionMs < 240 ? 1.15 : 0.45;
    flashColor = "#c6ff00";
    flashTimer = 0.28;
    lapBannerTimer = 1.25;
    playGameSfx(sfx, "pickup");

    // Store launch banner text briefly
    launchRatingLabel = `${(reactionMs / 1000).toFixed(3)}s · ${rating}`;

    lastFrame = performance.now();
    startLoop();
  }

  let launchRatingLabel = "";

  function steer(delta) {
    if (state !== "racing") return;
    const next = Math.max(0, Math.min(2, carLane + delta));
    if (next !== carLane) {
      carLane = next;
      carTargetX = laneCenterX(carLane);
      playGameSfx(sfx, "steer");
    }
  }

  function steerToLane(lane) {
    if (state !== "racing") return;
    const clamped = Math.max(0, Math.min(2, lane));
    if (clamped !== carLane) {
      carLane = clamped;
      carTargetX = laneCenterX(carLane);
      playGameSfx(sfx, "steer");
    }
  }

  function spawnParticles(x, y, color, count = 12) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.35 + Math.random() * 0.28,
        maxLife: 0.63,
        color,
      });
    }
  }

  function endRun() {
    state = "gameover";
    stopLoop();
    const roundedScore = Math.round(score);
    let isNewBest = false;

    if (roundedScore > bestScore) {
      bestScore = roundedScore;
      writeNumber(STORAGE_KEYS.bestScore, bestScore);
      isNewBest = true;
    }
    if (lap > bestLaps) {
      bestLaps = lap;
      writeNumber(STORAGE_KEYS.bestLaps, bestLaps);
    }

    shakeTimer = 0.26;
    flashColor = "#ff3b30";
    flashTimer = 0.35;
    spawnParticles(carX, carY, "#ff3b30", 18);
    spawnParticles(carX, carY, "#c6ff00", 8);
    playGameSfx(sfx, "crash");
    syncTelemetry();
    draw();

    const summary = isNewBest
      ? `New best: ${roundedScore} pts · L${lap} · ${acCount} AC pickups.`
      : `Score: ${roundedScore} pts · L${lap} · ${acCount} AC pickups · Best: ${bestScore}`;

    showOverlay(isNewBest ? "NEW PB — TLE HIT" : "DNF — TLE HIT", summary, "RACE AGAIN", false);
  }

  function update(dt) {
    const activeSpeed = speed + (boostTimer > 0 ? 150 : 0);
    roadScroll = (roadScroll + activeSpeed * dt) % 64;
    distance += activeSpeed * dt;
    score += activeSpeed * dt * 0.08 * (1 + streak * 0.08);

    // Smoothly ramp speed by distance
    speed = Math.min(820, 360 + distance * 0.052);

    // Lap every 1800 distance units
    const currentLap = Math.floor(distance / 1800) + 1;
    if (currentLap > lap) {
      lap = currentLap;
      lapBannerTimer = 1.2;
      launchRatingLabel = `LAP ${String(lap).padStart(2, "0")}`;
      score += 120;
      playGameSfx(sfx, "lap");
    }

    if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);
    if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (lapBannerTimer > 0) lapBannerTimer = Math.max(0, lapBannerTimer - dt);

    // Smooth car lane steering
    const prevX = carX;
    const ease = 1 - Math.exp(-dt * 18);
    carX += (carTargetX - carX) * ease;
    carTilt = Math.max(-0.28, Math.min(0.28, (carX - prevX) * 0.018));

    // Spawn obstacles (never block all 3 lanes!)
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const doubleChance = Math.min(0.58, 0.22 + lap * 0.08);
      const count = Math.random() < doubleChance ? 2 : 1;
      const lanes = [0, 1, 2];

      for (let i = 0; i < count; i++) {
        const pick = (Math.random() * lanes.length) | 0;
        const lane = lanes.splice(pick, 1)[0];
        entities.push({
          type: "obs",
          lane,
          y: -54,
          label: OBSTACLE_LABELS[(Math.random() * OBSTACLE_LABELS.length) | 0],
          nearMissed: false,
        });
      }

      const minInterval = Math.max(0.46, 1.02 - (speed - 360) * 0.0011);
      spawnTimer = minInterval * (0.85 + Math.random() * 0.3);
    }

    // Spawn AC pickups in a free lane
    pickupTimer -= dt;
    if (pickupTimer <= 0) {
      const blockedRecent = new Set(
        entities.filter((e) => e.type === "obs" && e.y < 80).map((e) => e.lane)
      );
      const freeLanes = [0, 1, 2].filter((l) => !blockedRecent.has(l));
      if (freeLanes.length > 0) {
        const lane = freeLanes[(Math.random() * freeLanes.length) | 0];
        entities.push({ type: "ac", lane, y: -40, label: "AC" });
      }
      pickupTimer = 2.0 + Math.random() * 1.4;
    }

    // Update entities & check collisions
    const carHalfW = 16;
    const carHalfH = 26;

    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      e.y += activeSpeed * dt;

      const ex = laneCenterX(e.lane);
      const dx = Math.abs(carX - ex);
      const dy = Math.abs(carY - e.y);

      if (e.type === "obs") {
        if (dx < carHalfW + laneWidth * 0.24 && dy < carHalfH + 16) {
          endRun();
          return;
        }
        if (!e.nearMissed && e.y > carY + 32 && Math.abs(carX - ex) < laneWidth * 1.08) {
          e.nearMissed = true;
          score += 15;
        }
      } else if (e.type === "ac") {
        if (dx < carHalfW + 18 && dy < carHalfH + 18) {
          acCount++;
          streak = Math.min(streak + 1, 8);
          score += 50 + streak * 10;
          boostTimer = Math.max(boostTimer, 0.55);
          flashColor = "#c6ff00";
          flashTimer = 0.14;
          spawnParticles(ex, e.y, "#c6ff00", 10);
          playGameSfx(sfx, "pickup");
          entities.splice(i, 1);
          continue;
        }
      }

      if (e.y > height + 80) {
        entities.splice(i, 1);
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }

    syncTelemetry();
  }

  function drawCar(x, y, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Exhaust glow when boosting
    if (boostTimer > 0 && !prefersReducedMotion) {
      ctx.fillStyle = "rgba(198, 255, 0, 0.55)";
      ctx.beginPath();
      ctx.moveTo(-6, 26);
      ctx.lineTo(0, 26 + 18 + Math.random() * 10);
      ctx.lineTo(6, 26);
      ctx.closePath();
      ctx.fill();
    }

    // Tires
    ctx.fillStyle = "#1c1c1c";
    ctx.strokeStyle = "#3a3a3a";
    ctx.lineWidth = 1;
    const wheels = [
      [-18, -14, 7, 13],
      [11, -14, 7, 13],
      [-19, 10, 8, 14],
      [11, 10, 8, 14],
    ];
    wheels.forEach(([wx, wy, ww, wh]) => {
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeRect(wx, wy, ww, wh);
    });

    // Rear wing
    ctx.fillStyle = "#c6ff00";
    ctx.fillRect(-16, 21, 32, 5);

    // Front wing
    ctx.fillStyle = "#c6ff00";
    ctx.beginPath();
    ctx.moveTo(-17, -18);
    ctx.lineTo(17, -18);
    ctx.lineTo(14, -22);
    ctx.lineTo(-14, -22);
    ctx.closePath();
    ctx.fill();

    // Chassis
    ctx.fillStyle = "#f5f5f5";
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(9, -6);
    ctx.lineTo(10, 14);
    ctx.lineTo(6, 23);
    ctx.lineTo(-6, 23);
    ctx.lineTo(-10, 14);
    ctx.lineTo(-9, -6);
    ctx.closePath();
    ctx.fill();

    // Center lime aero stripe
    ctx.fillStyle = "#c6ff00";
    ctx.fillRect(-2.2, -26, 4.4, 46);

    // Cockpit / Halo
    ctx.fillStyle = "#050505";
    ctx.beginPath();
    ctx.ellipse(0, 2, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    ctx.save();

    if (shakeTimer > 0 && !prefersReducedMotion) {
      const mag = shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Background tarmac surround
    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, width, height);

    // Side speed lines during boost / high speed
    if (!prefersReducedMotion && state === "racing") {
      ctx.strokeStyle =
        boostTimer > 0 ? "rgba(198, 255, 0, 0.2)" : "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1;
      const offset = (roadScroll * 2.5) % 90;
      for (let y = offset - 90; y < height; y += 90) {
        ctx.beginPath();
        ctx.moveTo(roadLeft - 24, y);
        ctx.lineTo(roadLeft - 24, y + 36);
        ctx.moveTo(roadLeft + roadWidth + 24, y + 25);
        ctx.lineTo(roadLeft + roadWidth + 24, y + 61);
        ctx.stroke();
      }
    }

    // Road surface
    ctx.fillStyle = "#0d0d0d";
    ctx.fillRect(roadLeft, 0, roadWidth, height);

    // Curbs (alternating obsidian & subtle lime/white ticks)
    const curbW = 6;
    const curbSeg = 32;
    for (let y = (roadScroll % (curbSeg * 2)) - curbSeg * 2; y < height; y += curbSeg) {
      const isLit = Math.floor((y - roadScroll) / curbSeg) % 2 === 0;
      ctx.fillStyle = isLit ? "#c6ff00" : "#1f1f1f";
      ctx.fillRect(roadLeft - curbW, y, curbW, curbSeg);
      ctx.fillRect(roadLeft + roadWidth, y, curbW, curbSeg);
    }

    // Lane dividers
    ctx.strokeStyle = "#222222";
    ctx.lineWidth = 2;
    ctx.setLineDash([22, 42]);
    ctx.lineDashOffset = -roadScroll;
    for (let l = 1; l <= 2; l++) {
      const lx = roadLeft + laneWidth * l;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Draw entities
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '500 12px "DM Mono", monospace';

    entities.forEach((e) => {
      const ex = laneCenterX(e.lane);
      if (e.type === "obs") {
        const bw = laneWidth * 0.62;
        const bh = 36;
        ctx.fillStyle = "#1c0a0a";
        ctx.strokeStyle = "#ff3b30";
        ctx.lineWidth = 1.5;
        ctx.fillRect(ex - bw / 2, e.y - bh / 2, bw, bh);
        ctx.strokeRect(ex - bw / 2, e.y - bh / 2, bw, bh);

        // Top hazard line
        ctx.fillStyle = "#ff3b30";
        ctx.fillRect(ex - bw / 2, e.y - bh / 2, bw, 4);

        ctx.fillStyle = "#ff857d";
        ctx.fillText(e.label, ex, e.y + 3);
      } else {
        // AC boost pickup
        ctx.save();
        ctx.translate(ex, e.y);
        ctx.fillStyle = "rgba(198, 255, 0, 0.16)";
        ctx.strokeStyle = "#c6ff00";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c6ff00";
        ctx.fillText("AC", 0, 1);
        ctx.restore();
      }
    });

    // Player car
    drawCar(carX, carY, carTilt);

    // Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Launch / lap floating banner
    if (lapBannerTimer > 0 && launchRatingLabel && state === "racing") {
      ctx.save();
      ctx.globalAlpha = Math.min(1, lapBannerTimer * 1.4);
      ctx.font = '400 20px "Righteous", sans-serif';
      ctx.fillStyle = "#c6ff00";
      ctx.fillText(launchRatingLabel, width / 2, 44);
      ctx.restore();
    }

    // Screen flash
    if (flashTimer > 0) {
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = Math.min(0.22, flashTimer * 0.65);
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function loop(now) {
    if (state !== "racing") {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    update(dt);
    if (state === "racing") {
      draw();
      rafId = requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    if (rafId !== null) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Controls
  startBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    beginStartSequence();
  });

  stage.addEventListener("pointerdown", (event) => {
    if (event.target === startBtn) return;

    if (state === "lights" || state === "hold") {
      triggerJumpStart();
      return;
    }
    if (state === "launch") {
      handleLaunchReaction();
      return;
    }
    if (state === "racing") {
      touchStartX = event.clientX;
      const rect = stage.getBoundingClientRect();
      const rel = (event.clientX - rect.left) / rect.width;
      if (rel < 0.36) steerToLane(0);
      else if (rel > 0.64) steerToLane(2);
      else steerToLane(1);
    }
  });

  stage.addEventListener(
    "pointerup",
    (event) => {
      if (state === "racing" && touchStartX !== null) {
        const dx = event.clientX - touchStartX;
        if (Math.abs(dx) > 36) {
          steer(dx > 0 ? 1 : -1);
        }
      }
      touchStartX = null;
    },
    { passive: true }
  );

  document.addEventListener("keydown", (event) => {
    // Do not intercept keys while typing in Mini-JARVIS command palette
    if (document.body.classList.contains("cmd-open")) return;
    if (document.body.classList.contains("menu-open")) return;
    if (document.body.classList.contains("drawer-open")) return;

    const key = event.key;

    if (state === "lights" || state === "hold") {
      if (key === " " || key === "Enter") {
        event.preventDefault();
        triggerJumpStart();
      }
      return;
    }

    if (state === "launch") {
      if (key === " " || key === "Enter") {
        event.preventDefault();
        handleLaunchReaction();
      }
      return;
    }

    if (state === "racing") {
      if (key === "ArrowLeft" || key.toLowerCase() === "a") {
        event.preventDefault();
        steer(-1);
      } else if (key === "ArrowRight" || key.toLowerCase() === "d") {
        event.preventDefault();
        steer(1);
      }
      return;
    }

    if ((state === "gameover" || state === "jumpstart") && document.activeElement === stage) {
      if (key === " " || key === "Enter" || key.toLowerCase() === "r") {
        event.preventDefault();
        beginStartSequence();
      }
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "racing") {
      endRun();
    }
  });

  window.addEventListener("resize", resize);
  syncTelemetry();
  resize();
}
