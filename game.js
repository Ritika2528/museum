(() => {
  "use strict";

  const CANVAS_W = 960;
  const CANVAS_H = 560;
  const WALL_THICKNESS = 24;
  const PLAYER_RADIUS = 14;
  const PLAYER_SPEED = 235;
  const ARTIFACT_RADIUS = 17;
  const BLOCKER_RADIUS = 15;

  // DOM References
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudArtifacts = document.getElementById("hud-artifacts");
  const hudScore = document.getElementById("hud-score");
  const hudTimer = document.getElementById("hud-timer");
  const hudTimerPill = document.getElementById("hud-timer-pill");
  const hudExit = document.getElementById("hud-exit");
  const hudExitPill = document.getElementById("hud-exit-pill");
  const statusMessage = document.getElementById("status-message");

  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const btnStart = document.getElementById("btn-start");
  const btnNextLevel = document.getElementById("btn-next-level");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnRetryLevel = document.getElementById("btn-retry-level");
  const btnRestartFull = document.getElementById("btn-restart-full");

  const overlayStart = document.getElementById("overlay-start");
  const overlayLevelClear = document.getElementById("overlay-level-clear");
  const overlayWin = document.getElementById("overlay-win");
  const overlayLose = document.getElementById("overlay-lose");

  const levelClearSummary = document.getElementById("level-clear-summary");
  const levelClearStats = document.getElementById("level-clear-stats");
  const winSummary = document.getElementById("win-summary");
  const winStats = document.getElementById("win-stats");
  const loseTitle = document.getElementById("lose-title");
  const loseReason = document.getElementById("lose-reason");
  const loseStats = document.getElementById("lose-stats");

  // Level Definitions
  const LEVELS = [
    {
      id: 1,
      name: "Gallery Wing — Training",
      subtitle: "Learn to recover stolen artifacts and escape without time pressure.",
      timeLimit: null, // No countdown timer in Level 1 training
      playerStart: { x: 78, y: 280 },
      exit: { x: 888, y: 240, w: 48, h: 80 },
      walls: [
        // Outer perimeter
        { x: 0, y: 0, w: CANVAS_W, h: WALL_THICKNESS },
        { x: 0, y: CANVAS_H - WALL_THICKNESS, w: CANVAS_W, h: WALL_THICKNESS },
        { x: 0, y: 0, w: WALL_THICKNESS, h: CANVAS_H },
        { x: CANVAS_W - WALL_THICKNESS, y: 0, w: WALL_THICKNESS, h: CANVAS_H },
        // Training gallery display dividers
        { x: 185, y: 24, w: 26, h: 170 },
        { x: 185, y: 366, w: 26, h: 170 },
        { x: 350, y: 138, w: 260, h: 26 },
        { x: 350, y: 396, w: 260, h: 26 },
        { x: 467, y: 230, w: 26, h: 100 },
        { x: 745, y: 24, w: 26, h: 162 },
        { x: 745, y: 374, w: 26, h: 162 }
      ],
      artifacts: [
        { x: 102, y: 92, type: "vase", name: "Ming Vase", value: 250 },
        { x: 102, y: 468, type: "scroll", name: "Ancient Scroll", value: 250 },
        { x: 480, y: 82, type: "crown", name: "Golden Crown", value: 300 },
        { x: 480, y: 478, type: "idol", name: "Jade Idol", value: 300 }
      ],
      blockers: []
    },
    {
      id: 2,
      name: "Grand Vault — High Security",
      subtitle: "Evade moving blockers and escape before security returns!",
      timeLimit: 45,
      playerStart: { x: 72, y: 478 },
      exit: { x: 888, y: 48, w: 48, h: 78 },
      walls: [
        // Outer perimeter
        { x: 0, y: 0, w: CANVAS_W, h: WALL_THICKNESS },
        { x: 0, y: CANVAS_H - WALL_THICKNESS, w: CANVAS_W, h: WALL_THICKNESS },
        { x: 0, y: 0, w: WALL_THICKNESS, h: CANVAS_H },
        { x: CANVAS_W - WALL_THICKNESS, y: 0, w: WALL_THICKNESS, h: CANVAS_H },
        // Grand Vault partitions
        { x: 198, y: 122, w: 26, h: 296 },
        { x: 348, y: 24, w: 26, h: 198 },
        { x: 348, y: 338, w: 26, h: 198 },
        { x: 520, y: 150, w: 180, h: 26 },
        { x: 520, y: 384, w: 180, h: 26 },
        { x: 750, y: 132, w: 26, h: 286 }
      ],
      artifacts: [
        { x: 108, y: 88, type: "vase", name: "Imperial Vase", value: 300 },
        { x: 282, y: 280, type: "scroll", name: "Cipher Scroll", value: 300 },
        { x: 445, y: 82, type: "mask", name: "Pharaoh Mask", value: 350 },
        { x: 610, y: 280, type: "crown", name: "Sovereign Crown", value: 400 },
        { x: 445, y: 478, type: "chalice", name: "Gilded Chalice", value: 350 },
        { x: 854, y: 478, type: "idol", name: "Emerald Idol", value: 400 }
      ],
      blockers: [
        {
          kind: "guard",
          label: "West Patrol",
          speed: 120,
          radius: 15,
          waypoints: [
            { x: 58, y: 215 },
            { x: 164, y: 215 }
          ]
        },
        {
          kind: "guard",
          label: "Central Guard",
          speed: 135,
          radius: 15,
          waypoints: [
            { x: 445, y: 145 },
            { x: 445, y: 415 }
          ]
        },
        {
          kind: "drone",
          label: "Vault Laser Drone",
          speed: 145,
          radius: 14,
          waypoints: [
            { x: 530, y: 226 },
            { x: 690, y: 226 },
            { x: 690, y: 334 },
            { x: 530, y: 334 }
          ]
        },
        {
          kind: "drone",
          label: "Upper Corridor Scanner",
          speed: 150,
          radius: 14,
          waypoints: [
            { x: 515, y: 86 },
            { x: 695, y: 86 }
          ]
        },
        {
          kind: "guard",
          label: "East Vault Guard",
          speed: 130,
          radius: 15,
          waypoints: [
            { x: 804, y: 225 },
            { x: 904, y: 225 }
          ]
        }
      ]
    }
  ];

  // Lightweight Web Audio SFX (no external assets required)
  const audio = {
    ctx: null,
    muted: false,
    ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
      const ac = this.ensureCtx();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    pickup() {
      this.tone(587.33, 0.09, "triangle", 0.09, 0);
      this.tone(880, 0.14, "triangle", 0.09, 0.06);
    },
    unlock() {
      this.tone(523.25, 0.1, "sine", 0.09, 0);
      this.tone(659.25, 0.1, "sine", 0.09, 0.09);
      this.tone(783.99, 0.18, "sine", 0.1, 0.18);
    },
    levelClear() {
      this.tone(523.25, 0.12, "triangle", 0.1, 0);
      this.tone(659.25, 0.12, "triangle", 0.1, 0.1);
      this.tone(783.99, 0.14, "triangle", 0.1, 0.2);
      this.tone(1046.5, 0.28, "triangle", 0.11, 0.3);
    },
    lose() {
      this.tone(240, 0.16, "sawtooth", 0.09, 0);
      this.tone(175, 0.28, "sawtooth", 0.09, 0.14);
    }
  };

  // Game State
  const state = {
    mode: "start", // "start" | "playing" | "level_clear" | "win" | "lose"
    levelIndex: 0,
    score: 0,
    levelStartScore: 0,
    elapsedTime: 0,
    timeRemaining: null,
    exitUnlocked: false,
    bannerText: "",
    bannerTimer: 0,
    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      walkCycle: 0
    },
    artifacts: [],
    blockers: [],
    particles: [],
    popups: [],
    keys: new Set()
  };

  function currentLevel() {
    return LEVELS[state.levelIndex];
  }

  function hideAllOverlays() {
    overlayStart.classList.add("hidden");
    overlayLevelClear.classList.add("hidden");
    overlayWin.classList.add("hidden");
    overlayLose.classList.add("hidden");
  }

  function loadLevel(index, preserveScore = false) {
    state.levelIndex = index;
    const lvl = LEVELS[index];
    if (!preserveScore) {
      state.score = 0;
    }
    state.levelStartScore = state.score;
    state.elapsedTime = 0;
    state.timeRemaining = lvl.timeLimit;
    state.exitUnlocked = false;
    state.bannerText = `LEVEL ${lvl.id}: ${lvl.name.toUpperCase()}`;
    state.bannerTimer = 2.6;

    state.player.x = lvl.playerStart.x;
    state.player.y = lvl.playerStart.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facingX = 1;
    state.player.facingY = 0;
    state.player.walkCycle = 0;

    state.artifacts = lvl.artifacts.map((a, idx) => ({
      ...a,
      id: idx,
      collected: false,
      bobOffset: idx * 1.1
    }));

    state.blockers = lvl.blockers.map((b) => {
      const first = b.waypoints[0];
      const second = b.waypoints[1] || first;
      return {
        ...b,
        x: first.x,
        y: first.y,
        targetIndex: b.waypoints.length > 1 ? 1 : 0,
        angle: Math.atan2(second.y - first.y, second.x - first.x),
        pulse: Math.random() * Math.PI * 2
      };
    });

    state.particles = [];
    state.popups = [];

    statusMessage.textContent =
      lvl.timeLimit === null
        ? "Training Wing: Recover all 4 artifacts and escape through the right exit."
        : "Grand Vault: Recover all 6 artifacts and evade moving blockers before security returns!";

    updateHUD();
  }

  function startGame() {
    hideAllOverlays();
    loadLevel(0, false);
    state.mode = "playing";
  }

  function restartCurrentLevel() {
    hideAllOverlays();
    state.score = state.levelStartScore;
    loadLevel(state.levelIndex, true);
    state.mode = "playing";
  }

  function startNextLevel() {
    hideAllOverlays();
    loadLevel(state.levelIndex + 1, true);
    state.mode = "playing";
  }

  function updateHUD() {
    const lvl = currentLevel();
    const collectedCount = state.artifacts.filter((a) => a.collected).length;
    const totalCount = state.artifacts.length;

    hudLevel.textContent = `${lvl.id} / ${LEVELS.length}`;
    hudArtifacts.textContent = `${collectedCount} / ${totalCount}`;
    hudScore.textContent = `${state.score}`;

    if (lvl.timeLimit === null) {
      hudTimer.textContent = "NO LIMIT";
      hudTimerPill.classList.remove("urgent");
    } else {
      const secs = Math.max(0, state.timeRemaining);
      hudTimer.textContent = `${secs.toFixed(1)}s`;
      if (secs <= 12) {
        hudTimerPill.classList.add("urgent");
      } else {
        hudTimerPill.classList.remove("urgent");
      }
    }

    if (state.exitUnlocked) {
      hudExit.textContent = "OPEN";
      hudExitPill.classList.remove("locked");
      hudExitPill.classList.add("unlocked");
    } else {
      hudExit.textContent = "LOCKED";
      hudExitPill.classList.remove("unlocked");
      hudExitPill.classList.add("locked");
    }
  }

  // Collision Helpers
  function resolveCircleRect(cx, cy, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= radius * radius) {
      return { x: cx, y: cy };
    }

    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = radius - dist;
      return {
        x: cx + (dx / dist) * overlap,
        y: cy + (dy / dist) * overlap
      };
    }

    // Center inside rectangle fallback: push along shallowest axis
    const leftPen = cx - rect.x;
    const rightPen = rect.x + rect.w - cx;
    const topPen = cy - rect.y;
    const bottomPen = rect.y + rect.h - cy;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) return { x: rect.x - radius, y: cy };
    if (minPen === rightPen) return { x: rect.x + rect.w + radius, y: cy };
    if (minPen === topPen) return { x: cx, y: rect.y - radius };
    return { x: cx, y: rect.y + rect.h + radius };
  }

  function circleIntersectsRect(cx, cy, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 50 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        size: 2.5 + Math.random() * 2.5,
        color
      });
    }
  }

  function spawnPopup(x, y, text, color = "#ffd978") {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0
    });
  }

  function triggerLose(title, reason) {
    state.mode = "lose";
    audio.lose();
    spawnParticles(state.player.x, state.player.y, "#f87171", 22);

    const collectedCount = state.artifacts.filter((a) => a.collected).length;
    loseTitle.textContent = title;
    loseReason.textContent = reason;
    loseStats.innerHTML = `
      <div class="result-stat-box"><span class="label">LEVEL</span><span class="val">${currentLevel().id} / ${LEVELS.length}</span></div>
      <div class="result-stat-box"><span class="label">ARTIFACTS</span><span class="val">${collectedCount} / ${state.artifacts.length}</span></div>
      <div class="result-stat-box"><span class="label">SCORE</span><span class="val">${state.score}</span></div>
    `;
    statusMessage.textContent = `${title} Press Retry Level or R to try again.`;
    overlayLose.classList.remove("hidden");
  }

  function handleLevelComplete() {
    const lvl = currentLevel();
    audio.levelClear();

    const timeBonus =
      lvl.timeLimit !== null ? Math.round(Math.max(0, state.timeRemaining) * 25) : 0;
    state.score += timeBonus;
    updateHUD();

    if (state.levelIndex === LEVELS.length - 1) {
      state.mode = "win";
      const remainingText =
        lvl.timeLimit !== null ? ` with ${state.timeRemaining.toFixed(1)}s to spare` : "";
      winSummary.textContent = `You recovered all stolen artifacts and escaped the Grand Vault${remainingText}!`;
      winStats.innerHTML = `
        <div class="result-stat-box"><span class="label">FINAL SCORE</span><span class="val">${state.score}</span></div>
        <div class="result-stat-box"><span class="label">TIME BONUS</span><span class="val">+${timeBonus}</span></div>
        <div class="result-stat-box"><span class="label">LEVELS CLEARED</span><span class="val">${LEVELS.length} / ${LEVELS.length}</span></div>
      `;
      statusMessage.textContent = "Mission Accomplished! You escaped with all stolen artifacts.";
      overlayWin.classList.remove("hidden");
      return;
    }

    // Level 1 -> Level 2 transition
    state.mode = "level_clear";
    levelClearSummary.textContent =
      "Training Wing cleared! Next up: Grand Vault with moving blockers and a 45-second security countdown.";
    levelClearStats.innerHTML = `
      <div class="result-stat-box"><span class="label">ARTIFACTS</span><span class="val">${state.artifacts.length} / ${state.artifacts.length}</span></div>
      <div class="result-stat-box"><span class="label">SCORE</span><span class="val">${state.score}</span></div>
      <div class="result-stat-box"><span class="label">TIME TAKEN</span><span class="val">${state.elapsedTime.toFixed(1)}s</span></div>
    `;
    statusMessage.textContent = "Level 1 Complete! Click Enter Level 2 to continue.";
    overlayLevelClear.classList.remove("hidden");
  }

  // Update Simulation
  function update(dt) {
    // Update particles and popups even on end states for polish
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.mode !== "playing") return;

    const lvl = currentLevel();
    state.elapsedTime += dt;
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    }

    // Countdown timer for timed levels
    if (lvl.timeLimit !== null) {
      state.timeRemaining -= dt;
      if (state.timeRemaining <= 0) {
        state.timeRemaining = 0;
        updateHUD();
        triggerLose(
          "SECURITY RETURNED!",
          "Time ran out before you could recover all artifacts and reach the exit."
        );
        return;
      }
    }

    // Player movement input
    let ix = 0;
    let iy = 0;
    if (state.keys.has("ArrowLeft") || state.keys.has("KeyA")) ix -= 1;
    if (state.keys.has("ArrowRight") || state.keys.has("KeyD")) ix += 1;
    if (state.keys.has("ArrowUp") || state.keys.has("KeyW")) iy -= 1;
    if (state.keys.has("ArrowDown") || state.keys.has("KeyS")) iy += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
      state.player.facingX = ix;
      state.player.facingY = iy;
      state.player.walkCycle += dt * 12;
    }

    state.player.x += ix * PLAYER_SPEED * dt;
    state.player.y += iy * PLAYER_SPEED * dt;

    // Resolve sprite-wall collisions (two passes for smooth corners)
    for (let pass = 0; pass < 2; pass++) {
      for (const wall of lvl.walls) {
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, wall);
        state.player.x = res.x;
        state.player.y = res.y;
      }
    }

    // Artifact pickup collision
    let newlyCollected = false;
    for (const art of state.artifacts) {
      if (art.collected) continue;
      const dist = Math.hypot(state.player.x - art.x, state.player.y - art.y);
      if (dist <= PLAYER_RADIUS + ARTIFACT_RADIUS) {
        art.collected = true;
        newlyCollected = true;
        state.score += art.value;
        audio.pickup();
        spawnParticles(art.x, art.y, "#ffd978", 16);
        spawnPopup(art.x, art.y - 12, `+${art.value} ${art.name}`, "#ffd978");
      }
    }

    if (newlyCollected && !state.exitUnlocked) {
      const allDone = state.artifacts.every((a) => a.collected);
      if (allDone) {
        state.exitUnlocked = true;
        state.bannerText = "ALL ARTIFACTS RECOVERED — EXIT UNLOCKED!";
        state.bannerTimer = 2.8;
        statusMessage.textContent = "Exit Unlocked! Sprint to the glowing green EXIT door!";
        audio.unlock();
        spawnParticles(lvl.exit.x + lvl.exit.w / 2, lvl.exit.y + lvl.exit.h / 2, "#34d399", 24);
      }
    }

    // Move and check moving blockers
    for (const b of state.blockers) {
      b.pulse += dt * 5;
      const target = b.waypoints[b.targetIndex];
      const dx = target.x - b.x;
      const dy = target.y - b.y;
      const dist = Math.hypot(dx, dy);
      const step = b.speed * dt;

      if (dist <= step || dist < 0.5) {
        b.x = target.x;
        b.y = target.y;
        b.targetIndex = (b.targetIndex + 1) % b.waypoints.length;
        const next = b.waypoints[b.targetIndex];
        b.angle = Math.atan2(next.y - b.y, next.x - b.x);
      } else {
        b.x += (dx / dist) * step;
        b.y += (dy / dist) * step;
        b.angle = Math.atan2(dy, dx);
      }

      // Sprite collision with player (forgiving 2px inset)
      const hitDist = Math.hypot(state.player.x - b.x, state.player.y - b.y);
      if (hitDist <= PLAYER_RADIUS + b.radius - 2) {
        updateHUD();
        triggerLose(
          "CAUGHT BY SECURITY!",
          `You collided with the ${b.label} while carrying stolen artifacts.`
        );
        return;
      }
    }

    // Check Exit door trigger
    if (state.exitUnlocked && circleIntersectsRect(state.player.x, state.player.y, PLAYER_RADIUS, lvl.exit)) {
      updateHUD();
      handleLevelComplete();
      return;
    }

    updateHUD();
  }

  // Rendering Helpers
  function drawFloor(nowSec) {
    // Rich dark marble museum tile grid
    ctx.fillStyle = "#101726";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const tile = 48;
    for (let gx = WALL_THICKNESS; gx < CANVAS_W - WALL_THICKNESS; gx += tile) {
      for (let gy = WALL_THICKNESS; gy < CANVAS_H - WALL_THICKNESS; gy += tile) {
        const checker = ((Math.floor(gx / tile) + Math.floor(gy / tile)) & 1) === 0;
        ctx.fillStyle = checker ? "#141d30" : "#11192a";
        ctx.fillRect(gx, gy, tile, tile);
      }
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let gx = WALL_THICKNESS; gx <= CANVAS_W - WALL_THICKNESS; gx += tile) {
      ctx.beginPath();
      ctx.moveTo(gx, WALL_THICKNESS);
      ctx.lineTo(gx, CANVAS_H - WALL_THICKNESS);
      ctx.stroke();
    }
    for (let gy = WALL_THICKNESS; gy <= CANVAS_H - WALL_THICKNESS; gy += tile) {
      ctx.beginPath();
      ctx.moveTo(WALL_THICKNESS, gy);
      ctx.lineTo(CANVAS_W - WALL_THICKNESS, gy);
      ctx.stroke();
    }

    // Subtle museum floor labels
    const lvl = currentLevel();
    ctx.save();
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(232, 193, 90, 0.25)";
    if (lvl.id === 1) {
      ctx.fillText("TRAINING WING · NO TIME PRESSURE", 480, 206);
      ctx.fillStyle = "rgba(203, 213, 225, 0.28)";
      ctx.fillText("RECOVER ALL 4 ARTIFACTS", 280, 284);
      ctx.fillText(
        state.exitUnlocked ? "EXIT OPEN ->" : "UNLOCKS AFTER 4 ARTIFACTS ->",
        650,
        284
      );
    } else {
      ctx.fillText("GRAND VAULT · HIGH SECURITY", 610, 198);
      const pulseAlpha = 0.18 + Math.sin(nowSec * 3) * 0.06;
      ctx.fillStyle = `rgba(248, 113, 113, ${pulseAlpha})`;
      ctx.fillText("WATCH FOR MOVING BLOCKERS", 610, 366);
    }
    ctx.restore();
  }

  function drawWalls(walls) {
    for (const w of walls) {
      // Base wall stone
      ctx.fillStyle = "#26324a";
      ctx.fillRect(w.x, w.y, w.w, w.h);

      // Top highlight & gold museum trim
      ctx.fillStyle = "#334260";
      ctx.fillRect(w.x + 2, w.y + 2, Math.max(0, w.w - 4), Math.max(0, w.h - 6));

      ctx.strokeStyle = "rgba(232, 193, 90, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    }
  }

  function drawExit(exit, nowSec) {
    const cx = exit.x + exit.w / 2;
    const cy = exit.y + exit.h / 2;

    if (state.exitUnlocked) {
      const pulse = 0.65 + Math.sin(nowSec * 6) * 0.25;
      ctx.save();
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 18 * pulse;
      ctx.fillStyle = "#065f46";
      ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);
      ctx.restore();

      ctx.fillStyle = "#ecfdf5";
      ctx.font = "800 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("EXIT", cx, cy - 3);
      ctx.fillText("OPEN", cx, cy + 12);
    } else {
      ctx.fillStyle = "#3b1721";
      ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

      // Security bars across locked exit
      ctx.strokeStyle = "rgba(248, 113, 113, 0.65)";
      ctx.lineWidth = 2;
      for (let by = exit.y + 12; by < exit.y + exit.h; by += 14) {
        ctx.beginPath();
        ctx.moveTo(exit.x + 6, by);
        ctx.lineTo(exit.x + exit.w - 6, by);
        ctx.stroke();
      }

      ctx.fillStyle = "#fecaca";
      ctx.font = "800 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LOCKED", cx, cy + 4);
    }
  }

  function drawArtifactSprite(art, nowSec) {
    const bob = Math.sin(nowSec * 3.5 + art.bobOffset) * 2.5;
    const x = art.x;
    const y = art.y + bob;

    // Pedestal base
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.arc(art.x, art.y, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 193, 90, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glow halo
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 24);
    glow.addColorStop(0, "rgba(255, 217, 120, 0.45)");
    glow.addColorStop(1, "rgba(255, 217, 120, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);

    switch (art.type) {
      case "crown": {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(-11, 7);
        ctx.lineTo(-12, -5);
        ctx.lineTo(-5, 0);
        ctx.lineTo(0, -9);
        ctx.lineTo(5, 0);
        ctx.lineTo(12, -5);
        ctx.lineTo(11, 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(0, 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "vase": {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.ellipse(0, 2, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(-4, -10, 8, 4);
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-4, -10, 8, 4);
        break;
      }
      case "scroll": {
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(-10, -6, 20, 12);
        ctx.fillStyle = "#b45309";
        ctx.fillRect(-12, -8, 3, 16);
        ctx.fillRect(9, -8, 3, 16);
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-6, -2);
        ctx.lineTo(6, -2);
        ctx.moveTo(-6, 2);
        ctx.lineTo(4, 2);
        ctx.stroke();
        break;
      }
      case "idol": {
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(9, -2);
        ctx.lineTo(6, 10);
        ctx.lineTo(-6, 10);
        ctx.lineTo(-9, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#a7f3d0";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#064e3b";
        ctx.fillRect(-4, -3, 2, 2);
        ctx.fillRect(2, -3, 2, 2);
        break;
      }
      case "mask": {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(-9, -9);
        ctx.lineTo(9, -9);
        ctx.lineTo(11, 2);
        ctx.lineTo(0, 11);
        ctx.lineTo(-11, 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(-6, -4, 4, 2.5);
        ctx.fillRect(2, -4, 4, 2.5);
        break;
      }
      case "chalice": {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(-9, -9);
        ctx.lineTo(9, -9);
        ctx.lineTo(5, 1);
        ctx.lineTo(-5, 1);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-2, 1, 4, 6);
        ctx.fillRect(-7, 7, 14, 3);
        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.arc(0, -4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  function drawBlocker(b) {
    // Subtle patrol path preview line
    if (b.waypoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(248, 113, 113, 0.16)";
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(b.waypoints[0].x, b.waypoints[0].y);
      for (let i = 1; i < b.waypoints.length; i++) {
        ctx.lineTo(b.waypoints[i].x, b.waypoints[i].y);
      }
      if (b.waypoints.length > 2) ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(b.x, b.y);

    if (b.kind === "guard") {
      // Flashlight cone in movement direction
      ctx.save();
      ctx.rotate(b.angle);
      const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
      cone.addColorStop(0, "rgba(248, 113, 113, 0.35)");
      cone.addColorStop(1, "rgba(248, 113, 113, 0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 56, -0.42, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Guard body & cap
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fecaca";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      // Visor / badge dot facing direction
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(Math.cos(b.angle) * 9, Math.sin(b.angle) * 9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Moving security laser drone
      const pulse = 1 + Math.sin(b.pulse) * 0.14;
      ctx.fillStyle = "rgba(244, 63, 94, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 1.45 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(b.pulse * 0.6);
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(-11, -11, 22, 22);
      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 2;
      ctx.strokeRect(-11, -11, 22, 22);

      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    const bob = Math.sin(p.walkCycle) * 1.6;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 10, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Agent cloak / body
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, bob * 0.4, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Satchel accent
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(-p.facingX * 6, -p.facingY * 6 + bob * 0.4, 4, 0, Math.PI * 2);
    ctx.fill();

    // Head / goggles pointing in facing direction
    const angle = Math.atan2(p.facingY, p.facingX);
    ctx.rotate(angle);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(3, -6, 7, 12);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(6, -4, 3, 3);
    ctx.fillRect(6, 1, 3, 3);

    ctx.restore();
  }

  function drawParticlesAndPopups() {
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = "800 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function drawBanner() {
    if (state.bannerTimer <= 0 || !state.bannerText) return;
    const alpha = Math.min(1, state.bannerTimer * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(11, 14, 23, 0.82)";
    ctx.strokeStyle = state.exitUnlocked ? "#34d399" : "#e8c15a";
    ctx.lineWidth = 1.5;
    const boxW = 460;
    const boxH = 34;
    const bx = (CANVAS_W - boxW) / 2;
    const by = 34;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.fillStyle = state.exitUnlocked ? "#6ee7b7" : "#ffd978";
    ctx.font = "800 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.bannerText, CANVAS_W / 2, by + 22);
    ctx.restore();
  }

  function render(nowMs) {
    const nowSec = nowMs / 1000;
    const lvl = currentLevel();

    drawFloor(nowSec);
    drawExit(lvl.exit, nowSec);
    drawWalls(lvl.walls);

    for (const art of state.artifacts) {
      if (!art.collected) {
        drawArtifactSprite(art, nowSec);
      }
    }

    for (const b of state.blockers) {
      drawBlocker(b);
    }

    drawPlayer();
    drawParticlesAndPopups();
    drawBanner();
  }

  // Input Listeners
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    state.keys.add(e.code);

    if (e.code === "KeyR" && !e.repeat) {
      if (state.mode === "playing" || state.mode === "lose") {
        restartCurrentLevel();
      }
    } else if (e.code === "KeyM" && !e.repeat) {
      toggleMute();
    } else if (e.code === "Enter" && !e.repeat) {
      if (state.mode === "start") startGame();
      else if (state.mode === "level_clear") startNextLevel();
      else if (state.mode === "lose") restartCurrentLevel();
      else if (state.mode === "win") startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    state.keys.clear();
  });

  function toggleMute() {
    audio.muted = !audio.muted;
    btnMute.textContent = audio.muted ? "Sound: OFF" : "Sound: ON";
  }

  btnMute.addEventListener("click", (e) => {
    e.currentTarget.blur();
    toggleMute();
  });
  btnRestart.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (state.mode === "start") {
      startGame();
    } else {
      restartCurrentLevel();
    }
  });
  btnStart.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startGame();
  });
  btnNextLevel.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startNextLevel();
  });
  btnPlayAgain.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startGame();
  });
  btnRetryLevel.addEventListener("click", (e) => {
    e.currentTarget.blur();
    restartCurrentLevel();
  });
  btnRestartFull.addEventListener("click", (e) => {
    e.currentTarget.blur();
    startGame();
  });

  // Main Animation Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render(now);
    requestAnimationFrame(loop);
  }

  // Initialize Level 1 backdrop behind Start Overlay
  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
