(() => {
  "use strict";

  const { CANVAS_W, CANVAS_H, WALL_THICKNESS } = window.MUSEUM_CONSTANTS;
  const LEVELS = window.MUSEUM_LEVELS;
  const PLAYER_RADIUS = 14;
  const PLAYER_SPEED = 235;
  const DASH_SPEED = 510;
  const DASH_DURATION = 0.18;
  const DASH_COOLDOWN = 1.8;
  const ARTIFACT_RADIUS = 17;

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
  const hudDash = document.getElementById("hud-dash");
  const hudDashPill = document.getElementById("hud-dash-pill");
  const statusMessage = document.getElementById("status-message");

  const btnLevels = document.getElementById("btn-levels");
  const btnCloseLevels = document.getElementById("btn-close-levels");
  const btnPause = document.getElementById("btn-pause");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnNextLevel = document.getElementById("btn-next-level");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnRetryLevel = document.getElementById("btn-retry-level");
  const btnRestartFull = document.getElementById("btn-restart-full");
  const btnTogglePad = document.getElementById("btn-toggle-pad");
  const touchControls = document.getElementById("touch-controls");
  const btnTouchDash = document.getElementById("btn-touch-dash");

  const overlayStart = document.getElementById("overlay-start");
  const overlayLevels = document.getElementById("overlay-levels");
  const levelSelectGrid = document.getElementById("level-select-grid");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayLevelClear = document.getElementById("overlay-level-clear");
  const overlayWin = document.getElementById("overlay-win");
  const overlayLose = document.getElementById("overlay-lose");

  const levelClearTitle = document.getElementById("level-clear-title");
  const levelClearSummary = document.getElementById("level-clear-summary");
  const levelClearStats = document.getElementById("level-clear-stats");
  const winSummary = document.getElementById("win-summary");
  const winStats = document.getElementById("win-stats");
  const loseTitle = document.getElementById("lose-title");
  const loseReason = document.getElementById("lose-reason");
  const loseStats = document.getElementById("lose-stats");

  // Level Definitions loaded from levels.js

  const audio = window.MuseumAudio;
  const renderer = window.MuseumRenderer;

  // Game State
  const state = {
    mode: "start", // "start" | "playing" | "level_clear" | "win" | "lose"
    levelIndex: 0,
    score: 0,
    levelStartScore: 0,
    elapsedTime: 0,
    timeRemaining: null,
    exitUnlocked: false,
    comboCount: 0,
    comboTimer: 0,
    bannerText: "",
    bannerTimer: 0,
    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      walkCycle: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0
    },
    artifacts: [],
    gems: [],
    keycards: [],
    gates: [],
    lasers: [],
    cameras: [],
    switches: [],
    blockers: [],
    particles: [],
    popups: [],
    keys: new Set()
  };

  function currentLevel() {
    return LEVELS[state.levelIndex];
  }

  const STORAGE_KEY = "museum_escape_progress_v1";

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveLevelProgress(levelId, stars, score) {
    try {
      const data = loadProgress();
      const prev = data[levelId] || { stars: 0, bestScore: 0 };
      data[levelId] = {
        stars: Math.max(prev.stars || 0, stars),
        bestScore: Math.max(prev.bestScore || 0, score)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  function computeLevelStars(lvl) {
    const underPar = !lvl.parTime || state.elapsedTime <= lvl.parTime;
    const allGems = state.gems.length === 0 || state.gems.every((g) => g.collected);
    if (underPar && allGems) return 3;
    if (underPar || allGems) return 2;
    return 1;
  }

  function formatStars(count) {
    return `${"★".repeat(count)}${"☆".repeat(3 - count)}`;
  }

  function openLevelSelect() {
    if (overlayLevels.classList.contains("hidden")) {
      state.returnModeBeforeLevels = state.mode;
    }
    if (state.mode === "playing") {
      state.mode = "paused";
    }
    state.keys.clear();
    const progress = loadProgress();
    levelSelectGrid.innerHTML = "";

    LEVELS.forEach((lvl, idx) => {
      const rec = progress[lvl.id] || { stars: 0, bestScore: 0 };
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `level-card${idx === state.levelIndex ? " active-wing" : ""}`;
      const limitLabel = lvl.timeLimit === null ? "No Time Limit" : `${lvl.timeLimit}s Limit`;
      btn.innerHTML = `
        <div class="level-card-top">
          <span>LEVEL ${lvl.id}</span>
          <span class="level-card-stars">${formatStars(rec.stars)}</span>
        </div>
        <div class="level-card-title">${lvl.name}</div>
        <div class="level-card-meta">${lvl.artifacts.length} Artifacts · ${limitLabel}</div>
        <div class="level-card-meta">Best: ${rec.bestScore || 0}</div>
      `;
      btn.addEventListener("click", (e) => {
        e.currentTarget.blur();
        hideAllOverlays();
        loadLevel(idx, false);
        state.mode = "playing";
      });
      levelSelectGrid.appendChild(btn);
    });

    hideAllOverlays();
    overlayLevels.classList.remove("hidden");
  }

  function closeLevelSelect() {
    overlayLevels.classList.add("hidden");
    const prev = state.returnModeBeforeLevels || "playing";
    state.mode = prev;
    if (prev === "start") overlayStart.classList.remove("hidden");
    else if (prev === "paused") overlayPause.classList.remove("hidden");
    else if (prev === "level_clear") overlayLevelClear.classList.remove("hidden");
    else if (prev === "win") overlayWin.classList.remove("hidden");
    else if (prev === "lose") overlayLose.classList.remove("hidden");
  }

  function hideAllOverlays() {
    overlayStart.classList.add("hidden");
    overlayLevels.classList.add("hidden");
    overlayPause.classList.add("hidden");
    overlayLevelClear.classList.add("hidden");
    overlayWin.classList.add("hidden");
    overlayLose.classList.add("hidden");
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      state.keys.clear();
      overlayPause.classList.remove("hidden");
      btnPause.textContent = "Resume";
      statusMessage.textContent = "Game Paused — Press P, Esc, or Resume to continue.";
    } else if (state.mode === "paused") {
      overlayPause.classList.add("hidden");
      state.mode = "playing";
      btnPause.textContent = "Pause";
      statusMessage.textContent = currentLevel().subtitle;
    }
  }

  function loadLevel(index, preserveScore = false) {
    btnPause.textContent = "Pause";
    state.levelIndex = index;
    const lvl = LEVELS[index];
    if (!preserveScore) {
      state.score = 0;
    }
    state.levelStartScore = state.score;
    state.elapsedTime = 0;
    state.timeRemaining = lvl.timeLimit;
    state.exitUnlocked = false;
    state.comboCount = 0;
    state.comboTimer = 0;
    state.bannerText = `LEVEL ${lvl.id}: ${lvl.name.toUpperCase()}`;
    state.bannerTimer = 2.6;

    state.player.x = lvl.playerStart.x;
    state.player.y = lvl.playerStart.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facingX = 1;
    state.player.facingY = 0;
    state.player.walkCycle = 0;
    state.player.dashTimer = 0;
    state.player.dashCooldown = 0;
    state.player.dashDirX = 1;
    state.player.dashDirY = 0;

    state.artifacts = lvl.artifacts.map((a, idx) => ({
      ...a,
      id: idx,
      collected: false,
      bobOffset: idx * 1.1
    }));

    state.gems = (lvl.gems || []).map((g, idx) => ({
      ...g,
      id: idx,
      collected: false
    }));

    state.keycards = (lvl.keycards || []).map((k, idx) => ({
      ...k,
      id: idx,
      collected: false
    }));

    state.gates = (lvl.gates || []).map((g, idx) => ({
      ...g,
      id: idx,
      open: false
    }));

    state.lasers = (lvl.lasers || []).map((l, idx) => ({
      ...l,
      id: idx,
      mode: "off"
    }));

    state.cameras = (lvl.cameras || []).map((c, idx) => ({
      ...c,
      id: idx,
      angle: c.baseAngle || 0,
      alertLevel: 0,
      disabledTimer: 0,
      beepCooldown: 0
    }));

    state.switches = (lvl.switches || []).map((s, idx) => ({
      ...s,
      id: idx,
      activeTimer: 0,
      rearmDelay: 0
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

    if (state.player.dashTimer > 0) {
      hudDash.textContent = "ACTIVE";
      hudDashPill.classList.add("ready");
      hudDashPill.classList.remove("cooling");
    } else if (state.player.dashCooldown <= 0) {
      hudDash.textContent = "READY";
      hudDashPill.classList.add("ready");
      hudDashPill.classList.remove("cooling");
    } else {
      hudDash.textContent = `${state.player.dashCooldown.toFixed(1)}s`;
      hudDashPill.classList.remove("ready");
      hudDashPill.classList.add("cooling");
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

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy;
    if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
    return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
  }

  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let t0 = 0;
    let t1 = 1;
    const checks = [
      [-dx, x1 - rect.x],
      [dx, rect.x + rect.w - x1],
      [-dy, y1 - rect.y],
      [dy, rect.y + rect.h - y1]
    ];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-8) {
        if (q < 0) return false;
      } else {
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2, walls) {
    for (const w of walls) {
      if (segmentIntersectsRect(x1, y1, x2, y2, w)) return false;
    }
    return true;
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
    const stars = computeLevelStars(lvl);
    const levelEarnedScore = state.score - state.levelStartScore;
    saveLevelProgress(lvl.id, stars, levelEarnedScore);
    updateHUD();

    if (state.levelIndex === LEVELS.length - 1) {
      state.mode = "win";
      const remainingText =
        lvl.timeLimit !== null ? ` with ${state.timeRemaining.toFixed(1)}s to spare` : "";
      winSummary.textContent = `You recovered all stolen artifacts and escaped the Grand Vault${remainingText}!`;
      winStats.innerHTML = `
        <div class="result-stat-box"><span class="label">RATING</span><span class="val">${formatStars(stars)}</span></div>
        <div class="result-stat-box"><span class="label">FINAL SCORE</span><span class="val">${state.score}</span></div>
        <div class="result-stat-box"><span class="label">TIME BONUS</span><span class="val">+${timeBonus}</span></div>
        <div class="result-stat-box"><span class="label">LEVELS CLEARED</span><span class="val">${LEVELS.length} / ${LEVELS.length}</span></div>
      `;
      statusMessage.textContent = "Mission Accomplished! You escaped with all stolen artifacts.";
      overlayWin.classList.remove("hidden");
      return;
    }

    // Transition to next level
    const nextLvl = LEVELS[state.levelIndex + 1];
    state.mode = "level_clear";
    levelClearTitle.textContent = `LEVEL ${lvl.id} COMPLETE`;
    levelClearSummary.textContent = `${lvl.name} cleared! Next up: Level ${nextLvl.id} — ${nextLvl.name}. ${nextLvl.subtitle}`;
    btnNextLevel.textContent = `Enter Level ${nextLvl.id}`;
    levelClearStats.innerHTML = `
      <div class="result-stat-box"><span class="label">RATING</span><span class="val">${formatStars(stars)}</span></div>
      <div class="result-stat-box"><span class="label">ARTIFACTS</span><span class="val">${state.artifacts.length} / ${state.artifacts.length}</span></div>
      <div class="result-stat-box"><span class="label">SCORE</span><span class="val">${state.score}</span></div>
      <div class="result-stat-box"><span class="label">TIME TAKEN</span><span class="val">${state.elapsedTime.toFixed(1)}s</span></div>
    `;
    statusMessage.textContent = `Level ${lvl.id} Complete! Click Enter Level ${nextLvl.id} to continue.`;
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
    if (state.comboTimer > 0) {
      state.comboTimer = Math.max(0, state.comboTimer - dt);
      if (state.comboTimer === 0) state.comboCount = 0;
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

    // Player movement input & dash cooldown
    if (state.player.dashCooldown > 0) {
      state.player.dashCooldown = Math.max(0, state.player.dashCooldown - dt);
    }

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

    if (state.player.dashTimer > 0) {
      state.player.dashTimer = Math.max(0, state.player.dashTimer - dt);
      state.player.x += state.player.dashDirX * DASH_SPEED * dt;
      state.player.y += state.player.dashDirY * DASH_SPEED * dt;
      if (Math.random() < 0.75) {
        spawnParticles(state.player.x, state.player.y, "#7dd3fc", 2);
      }
    } else {
      state.player.x += ix * PLAYER_SPEED * dt;
      state.player.y += iy * PLAYER_SPEED * dt;
    }

    // Resolve sprite-wall and locked-gate collisions (two passes for smooth corners)
    for (let pass = 0; pass < 2; pass++) {
      for (const wall of lvl.walls) {
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, wall);
        state.player.x = res.x;
        state.player.y = res.y;
      }
      for (const gate of state.gates) {
        if (gate.open) continue;
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, gate);
        state.player.x = res.x;
        state.player.y = res.y;
      }
    }

    // Keycard pickup & gate unlocking
    for (const kc of state.keycards) {
      if (kc.collected) continue;
      const dist = Math.hypot(state.player.x - kc.x, state.player.y - kc.y);
      if (dist <= PLAYER_RADIUS + 16) {
        kc.collected = true;
        state.score += 150;
        audio.keycard();
        spawnParticles(kc.x, kc.y, "#22d3ee", 16);
        spawnPopup(kc.x, kc.y - 12, `${kc.label || kc.color.toUpperCase() + " KEY"}`, "#67e8f9");
        for (const gate of state.gates) {
          if (gate.color === kc.color && !gate.open) {
            gate.open = true;
            spawnParticles(gate.x + gate.w / 2, gate.y + gate.h / 2, "#34d399", 18);
          }
        }
      }
    }

    // Artifact pickup collision (with rapid-recovery combo streak bonus)
    let newlyCollected = false;
    for (const art of state.artifacts) {
      if (art.collected) continue;
      const dist = Math.hypot(state.player.x - art.x, state.player.y - art.y);
      if (dist <= PLAYER_RADIUS + ARTIFACT_RADIUS) {
        art.collected = true;
        newlyCollected = true;
        state.comboCount = state.comboTimer > 0 ? Math.min(5, state.comboCount + 1) : 1;
        state.comboTimer = 4.5;
        const streakBonus = state.comboCount > 1 ? (state.comboCount - 1) * 50 : 0;
        const totalGain = art.value + streakBonus;
        state.score += totalGain;
        audio.pickup();
        spawnParticles(art.x, art.y, "#ffd978", 16);
        const comboTag = state.comboCount > 1 ? ` (x${state.comboCount})` : "";
        spawnPopup(art.x, art.y - 12, `+${totalGain} ${art.name}${comboTag}`, "#ffd978");
      }
    }

    // Optional bonus gem pickup
    for (const gem of state.gems) {
      if (gem.collected) continue;
      const dist = Math.hypot(state.player.x - gem.x, state.player.y - gem.y);
      if (dist <= PLAYER_RADIUS + 15) {
        gem.collected = true;
        const val = gem.value || 500;
        state.score += val;
        audio.gem();
        spawnParticles(gem.x, gem.y, "#c084fc", 20);
        spawnPopup(gem.x, gem.y - 12, `+${val} ${gem.label || "BONUS GEM"}`, "#e9d5ff");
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

    // Security override switches (temporarily disable linked lasers & cameras)
    for (const sw of state.switches) {
      if (sw.activeTimer > 0) sw.activeTimer = Math.max(0, sw.activeTimer - dt);
      if (sw.rearmDelay > 0) sw.rearmDelay = Math.max(0, sw.rearmDelay - dt);

      const dist = Math.hypot(state.player.x - sw.x, state.player.y - sw.y);
      if (dist <= PLAYER_RADIUS + 16 && sw.activeTimer <= 0.2 && sw.rearmDelay <= 0) {
        const dur = sw.duration || 6.5;
        sw.activeTimer = dur;
        sw.rearmDelay = 1.0;
        state.score += 100;
        audio.switchHack();
        spawnParticles(sw.x, sw.y, "#34d399", 14);
        spawnPopup(sw.x, sw.y - 14, `${sw.label || "OVERRIDE"} (${dur}s)`, "#6ee7b7");

        const targetGroup = sw.group || "all";
        for (const l of state.lasers) {
          if (targetGroup === "all" || l.group === targetGroup) {
            l.disabledTimer = Math.max(l.disabledTimer || 0, dur);
          }
        }
        for (const c of state.cameras) {
          if (targetGroup === "all" || c.group === targetGroup) {
            c.disabledTimer = Math.max(c.disabledTimer || 0, dur);
          }
        }
      }
    }

    // Update cycling laser beams and check collisions
    for (const l of state.lasers) {
      if (l.disabledTimer && l.disabledTimer > 0) {
        l.disabledTimer = Math.max(0, l.disabledTimer - dt);
        l.mode = "off";
        continue;
      }
      const period = l.period || 3.4;
      const activeDur = l.activeDuration || 1.5;
      const phase = ((state.elapsedTime + (l.phaseOffset || 0)) % period + period) % period;
      if (phase < activeDur) {
        l.mode = "active";
        const dist = pointToSegmentDist(state.player.x, state.player.y, l.x1, l.y1, l.x2, l.y2);
        if (dist <= PLAYER_RADIUS - 1) {
          updateHUD();
          triggerLose(
            "LASER TRIPWIRE TRIGGERED!",
            "You crossed an active laser security beam. Time your dash or disable the grid!"
          );
          return;
        }
      } else if (phase >= period - 0.65) {
        l.mode = "warning";
      } else {
        l.mode = "off";
      }
    }

    // Update sweeping CCTV cameras and check detection
    for (const cam of state.cameras) {
      if (cam.disabledTimer > 0) {
        cam.disabledTimer = Math.max(0, cam.disabledTimer - dt);
        cam.alertLevel = Math.max(0, cam.alertLevel - dt * 2);
        continue;
      }

      cam.angle =
        (cam.baseAngle || 0) +
        Math.sin(state.elapsedTime * (cam.sweepSpeed || 1.2) + (cam.phaseOffset || 0)) *
          (cam.sweepAngle || 0.7);
      if (cam.beepCooldown > 0) cam.beepCooldown = Math.max(0, cam.beepCooldown - dt);

      const dx = state.player.x - cam.x;
      const dy = state.player.y - cam.y;
      const dist = Math.hypot(dx, dy);
      const range = cam.range || 175;
      const halfFov = (cam.fov || 0.55) / 2;

      let spotted = false;
      if (dist <= range) {
        let diff = Math.atan2(dy, dx) - cam.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= halfFov && hasLineOfSight(cam.x, cam.y, state.player.x, state.player.y, lvl.walls)) {
          spotted = true;
        }
      }

      if (spotted) {
        cam.alertLevel = Math.min(1, cam.alertLevel + dt * 1.6);
        if (cam.beepCooldown <= 0) {
          audio.cameraWarn();
          cam.beepCooldown = 0.22;
        }
        if (cam.alertLevel >= 1) {
          updateHUD();
          triggerLose(
            "SPOTTED BY CCTV!",
            "A security camera locked onto you. Hide behind walls or dash out of its cone!"
          );
          return;
        }
      } else {
        cam.alertLevel = Math.max(0, cam.alertLevel - dt * 1.1);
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

  function render(nowMs) {
    renderer.render(ctx, currentLevel(), state, PLAYER_RADIUS, nowMs);
  }

  function triggerDash() {
    if (state.mode !== "playing") return;
    if (state.player.dashTimer > 0 || state.player.dashCooldown > 0) return;

    let dx = 0;
    let dy = 0;
    if (state.keys.has("ArrowLeft") || state.keys.has("KeyA")) dx -= 1;
    if (state.keys.has("ArrowRight") || state.keys.has("KeyD")) dx += 1;
    if (state.keys.has("ArrowUp") || state.keys.has("KeyW")) dy -= 1;
    if (state.keys.has("ArrowDown") || state.keys.has("KeyS")) dy += 1;

    if (dx === 0 && dy === 0) {
      dx = state.player.facingX;
      dy = state.player.facingY;
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    state.player.dashDirX = dx;
    state.player.dashDirY = dy;
    state.player.dashTimer = DASH_DURATION;
    state.player.dashCooldown = DASH_COOLDOWN;
    audio.dash();
    spawnParticles(state.player.x, state.player.y, "#38bdf8", 8);
  }

  // Input Listeners
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    state.keys.add(e.code);

    if ((e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) {
      triggerDash();
    } else if (e.code === "KeyL" && !e.repeat) {
      if (overlayLevels.classList.contains("hidden")) {
        openLevelSelect();
      } else {
        closeLevelSelect();
      }
    } else if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) {
      if (!overlayLevels.classList.contains("hidden")) {
        closeLevelSelect();
      } else {
        togglePause();
      }
    } else if (e.code === "KeyR" && !e.repeat) {
      if (state.mode === "playing" || state.mode === "lose" || state.mode === "paused") {
        restartCurrentLevel();
      }
    } else if (e.code === "KeyM" && !e.repeat) {
      toggleMute();
    } else if (e.code === "Enter" && !e.repeat) {
      if (state.mode === "start") startGame();
      else if (state.mode === "paused") togglePause();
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

  btnLevels.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (overlayLevels.classList.contains("hidden")) {
      openLevelSelect();
    } else {
      closeLevelSelect();
    }
  });
  btnCloseLevels.addEventListener("click", (e) => {
    e.currentTarget.blur();
    closeLevelSelect();
  });
  btnPause.addEventListener("click", (e) => {
    e.currentTarget.blur();
    togglePause();
  });
  btnResume.addEventListener("click", (e) => {
    e.currentTarget.blur();
    togglePause();
  });
  btnPauseRestart.addEventListener("click", (e) => {
    e.currentTarget.blur();
    restartCurrentLevel();
  });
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

  // On-screen Touch / Mouse Pad controls
  btnTogglePad.addEventListener("click", (e) => {
    e.currentTarget.blur();
    const isHidden = touchControls.classList.toggle("hidden");
    btnTogglePad.textContent = isHidden ? "On-Screen Pad: OFF" : "On-Screen Pad: ON";
  });

  btnTouchDash.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    triggerDash();
  });

  for (const btn of touchControls.querySelectorAll(".dpad-btn")) {
    const keyCode = btn.dataset.key;
    const press = (e) => {
      e.preventDefault();
      state.keys.add(keyCode);
    };
    const release = (e) => {
      e.preventDefault();
      state.keys.delete(keyCode);
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  }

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
