(() => {
  "use strict";

  const { CANVAS_W, CANVAS_H, WALL_THICKNESS } = window.MUSEUM_CONSTANTS;

  function drawFloor(ctx, lvl, state, nowSec) {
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
    } else if (lvl.id === 2) {
      ctx.fillText("GRAND VAULT · HIGH SECURITY", 610, 198);
      const pulseAlpha = 0.18 + Math.sin(nowSec * 3) * 0.06;
      ctx.fillStyle = `rgba(248, 113, 113, ${pulseAlpha})`;
      ctx.fillText("WATCH FOR MOVING BLOCKERS", 610, 366);
    } else {
      ctx.fillText(lvl.name.toUpperCase(), CANVAS_W / 2, 46);
    }
    ctx.restore();
  }

  const KEYCARD_COLORS = {
    cyan: { fill: "#22d3ee", stroke: "#cffafe", bg: "rgba(34, 211, 238, 0.22)" },
    amber: { fill: "#fbbf24", stroke: "#fef3c7", bg: "rgba(251, 191, 36, 0.22)" },
    magenta: { fill: "#e879f9", stroke: "#fae8ff", bg: "rgba(232, 121, 249, 0.22)" }
  };

  function drawGates(ctx, gates, nowSec) {
    for (const g of gates) {
      if (g.open) continue;
      const palette = KEYCARD_COLORS[g.color] || KEYCARD_COLORS.cyan;
      const pulse = 0.7 + Math.sin(nowSec * 5) * 0.25;

      ctx.save();
      ctx.fillStyle = palette.bg;
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.strokeStyle = palette.fill;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x + 1, g.y + 1, g.w - 2, g.h - 2);

      // Energy bars across the gate
      const horizontal = g.w > g.h;
      ctx.beginPath();
      if (horizontal) {
        for (let bx = g.x + 10; bx < g.x + g.w - 4; bx += 12) {
          ctx.moveTo(bx, g.y + 3);
          ctx.lineTo(bx, g.y + g.h - 3);
        }
      } else {
        for (let by = g.y + 10; by < g.y + g.h - 4; by += 12) {
          ctx.moveTo(g.x + 3, by);
          ctx.lineTo(g.x + g.w - 3, by);
        }
      }
      ctx.stroke();

      // Keyhole badge
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(g.x + g.w / 2, g.y + g.h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.fill;
      ctx.beginPath();
      ctx.arc(g.x + g.w / 2, g.y + g.h / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawKeycards(ctx, keycards, nowSec) {
    for (const k of keycards) {
      if (k.collected) continue;
      const palette = KEYCARD_COLORS[k.color] || KEYCARD_COLORS.cyan;
      const bob = Math.sin(nowSec * 4 + k.x * 0.05) * 2.5;

      ctx.save();
      ctx.translate(k.x, k.y + bob);
      ctx.fillStyle = palette.bg;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.fill;
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, -7, 20, 14);
      ctx.strokeRect(-10, -7, 20, 14);

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-7, -3, 14, 3);
      ctx.fillStyle = palette.stroke;
      ctx.fillRect(-7, 2, 5, 2.5);
      ctx.restore();
    }
  }

  function drawLasers(ctx, lasers, nowSec) {
    for (const l of lasers) {
      // Emitter sockets at both endpoints
      ctx.save();
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      for (const pt of [
        { x: l.x1, y: l.y1 },
        { x: l.x2, y: l.y2 }
      ]) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (l.mode === "warning") {
        const blink = Math.sin(nowSec * 28) > 0 ? 0.75 : 0.25;
        ctx.strokeStyle = `rgba(251, 191, 36, ${blink})`;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      } else if (l.mode === "active") {
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "rgba(244, 63, 94, 0.5)";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function raySegmentRectDist(ox, oy, dx, dy, maxDist, rect) {
    let tMin = maxDist;
    const invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e9;
    const invY = Math.abs(dy) > 1e-6 ? 1 / dy : 1e9;
    const tx1 = (rect.x - ox) * invX;
    const tx2 = (rect.x + rect.w - ox) * invX;
    const ty1 = (rect.y - oy) * invY;
    const ty2 = (rect.y + rect.h - oy) * invY;

    const tEnter = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2));
    const tExit = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2));
    if (tExit >= Math.max(0, tEnter) && tEnter >= 0 && tEnter < tMin) {
      tMin = tEnter;
    }
    return tMin;
  }

  function drawCameras(ctx, cameras, walls) {
    for (const c of cameras) {
      if (c.disabledTimer > 0) {
        // Offline camera housing
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const halfFov = (c.fov || 0.55) / 2;
      const range = c.range || 175;
      const steps = 22;

      ctx.save();
      const alertRatio = Math.min(1, c.alertLevel || 0);
      const r = 248;
      const g = Math.round(191 - alertRatio * 120);
      const b = Math.round(36 + alertRatio * 77);
      const fillAlpha = 0.16 + alertRatio * 0.24;

      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      for (let i = 0; i <= steps; i++) {
        const ang = c.angle - halfFov + (i / steps) * (halfFov * 2);
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        let hitDist = range;
        for (const w of walls) {
          const d = raySegmentRectDist(c.x, c.y, dx, dy, hitDist, w);
          if (d < hitDist) hitDist = d;
        }
        ctx.lineTo(c.x + dx * hitDist, c.y + dy * hitDist);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${fillAlpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.45)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Camera housing
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-7, -6, 15, 12);
      ctx.strokeStyle = alertRatio > 0.2 ? "#f87171" : "#fbbf24";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-7, -6, 15, 12);
      ctx.fillStyle = alertRatio > 0.2 ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(6, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (alertRatio > 0.05) {
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(c.x - 16, c.y - 18, 32, 5);
        ctx.fillStyle = alertRatio > 0.6 ? "#ef4444" : "#fbbf24";
        ctx.fillRect(c.x - 16, c.y - 18, 32 * alertRatio, 5);
        ctx.restore();
      }
    }
  }

  function drawSwitches(ctx, switches, nowSec) {
    for (const sw of switches) {
      ctx.save();
      ctx.translate(sw.x, sw.y);

      const isActive = sw.activeTimer > 0;
      const pulse = 0.75 + Math.sin(nowSec * 4) * 0.25;

      // Console pad
      ctx.fillStyle = isActive ? "rgba(52, 211, 153, 0.2)" : "rgba(56, 189, 248, 0.2)";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      // Active override progress ring
      if (isActive && sw.duration > 0) {
        const pct = Math.max(0, sw.activeTimer / sw.duration);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Terminal screen icon
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-9, -8, 18, 16);
      ctx.strokeStyle = isActive ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-9, -8, 18, 16);

      ctx.fillStyle = isActive ? "#6ee7b7" : "#7dd3fc";
      ctx.fillRect(-6, -4, 12, 4);
      ctx.fillRect(-6, 2, 7, 2);

      ctx.restore();
    }
  }

  function drawWalls(ctx, walls) {
    // Wall drop shadows for depth
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    for (const w of walls) {
      ctx.fillRect(w.x + 4, w.y + 5, w.w, w.h);
    }
    ctx.restore();

    for (const w of walls) {
    for (const w of walls) {
      ctx.fillStyle = "#26324a";
      ctx.fillRect(w.x, w.y, w.w, w.h);

      ctx.fillStyle = "#334260";
      ctx.fillRect(w.x + 2, w.y + 2, Math.max(0, w.w - 4), Math.max(0, w.h - 6));

      ctx.strokeStyle = "rgba(232, 193, 90, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    }
  }

  function drawExit(ctx, exit, exitUnlocked, nowSec) {
    const cx = exit.x + exit.w / 2;
    const cy = exit.y + exit.h / 2;

    if (exitUnlocked) {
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

  function drawGems(ctx, gems, nowSec) {
    for (const gem of gems) {
      if (gem.collected) continue;
      const bob = Math.sin(nowSec * 4.5 + gem.x * 0.04) * 2.5;
      const pulse = 0.65 + Math.sin(nowSec * 6) * 0.25;

      ctx.save();
      ctx.translate(gem.x, gem.y + bob);
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 12 * pulse;

      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(9, -2);
      ctx.lineTo(0, 10);
      ctx.lineTo(-9, -2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#f3e8ff";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = "#e9d5ff";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(4, -2);
      ctx.lineTo(0, 3);
      ctx.lineTo(-4, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawArtifactSprite(ctx, art, nowSec) {
    const bob = Math.sin(nowSec * 3.5 + art.bobOffset) * 2.5;
    const x = art.x;
    const y = art.y + bob;

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.arc(art.x, art.y, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 193, 90, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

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

  function drawBlocker(ctx, b) {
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

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(Math.cos(b.angle) * 9, Math.sin(b.angle) * 9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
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

  function drawPlayer(ctx, p, playerRadius) {
    const bob = Math.sin(p.walkCycle) * 1.6;

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 10, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.dashTimer > 0) {
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, playerRadius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = p.dashTimer > 0 ? "#7dd3fc" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, bob * 0.4, playerRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(-p.facingX * 6, -p.facingY * 6 + bob * 0.4, 4, 0, Math.PI * 2);
    ctx.fill();

    const angle = Math.atan2(p.facingY, p.facingX);
    ctx.rotate(angle);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(3, -6, 7, 12);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(6, -4, 3, 3);
    ctx.fillRect(6, 1, 3, 3);

    ctx.restore();
  }

  function drawParticlesAndPopups(ctx, state) {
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

  function drawObjectivePointer(ctx, lvl, state, nowSec) {
    if (state.mode !== "playing") return;
    const p = state.player;
    let targetX = null;
    let targetY = null;
    let color = "#34d399";

    if (state.exitUnlocked) {
      targetX = lvl.exit.x + lvl.exit.w / 2;
      targetY = lvl.exit.y + lvl.exit.h / 2;
      color = "#34d399";
    } else {
      const remaining = state.artifacts.filter((a) => !a.collected);
      if (remaining.length > 0 && remaining.length <= 2) {
        let bestDist = Infinity;
        for (const a of remaining) {
          const d = Math.hypot(a.x - p.x, a.y - p.y);
          if (d < bestDist) {
            bestDist = d;
            targetX = a.x;
            targetY = a.y;
          }
        }
        color = "#ffd978";
      }
    }

    if (targetX === null) return;
    const dist = Math.hypot(targetX - p.x, targetY - p.y);
    if (dist < 42) return;

    const ang = Math.atan2(targetY - p.y, targetX - p.x);
    const orbit = 25 + Math.sin(nowSec * 6) * 2;
    ctx.save();
    ctx.translate(p.x + Math.cos(ang) * orbit, p.y + Math.sin(ang) * orbit);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -4.5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawVignetteAndKeyBadges(ctx, lvl, state, nowSec) {
    // Subtle museum spotlight vignette
    const grad = ctx.createRadialGradient(
      CANVAS_W / 2,
      CANVAS_H / 2,
      CANVAS_H * 0.35,
      CANVAS_W / 2,
      CANVAS_H / 2,
      CANVAS_W * 0.65
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, "rgba(4, 6, 12, 0.42)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Urgent crimson pulse border when timer <= 10s
    if (lvl.timeLimit !== null && state.timeRemaining !== null && state.timeRemaining <= 10 && state.mode === "playing") {
      const alarmAlpha = 0.12 + Math.abs(Math.sin(nowSec * 6)) * 0.16;
      ctx.strokeStyle = `rgba(248, 113, 113, ${alarmAlpha})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(WALL_THICKNESS, WALL_THICKNESS, CANVAS_W - WALL_THICKNESS * 2, CANVAS_H - WALL_THICKNESS * 2);
    }

    // Keycard inventory badges
    if (state.keycards.length > 0) {
      let bx = 36;
      const by = 36;
      for (const kc of state.keycards) {
        const palette = KEYCARD_COLORS[kc.color] || KEYCARD_COLORS.cyan;
        ctx.save();
        ctx.fillStyle = kc.collected ? palette.bg : "rgba(15, 23, 42, 0.72)";
        ctx.strokeStyle = kc.collected ? palette.fill : "rgba(148, 163, 184, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.fillRect(bx, by, 72, 22);
        ctx.strokeRect(bx, by, 72, 22);

        ctx.fillStyle = kc.collected ? palette.stroke : "#64748b";
        ctx.font = "700 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          kc.collected ? `${kc.color.toUpperCase()} ✓` : `${kc.color.toUpperCase()} KEY`,
          bx + 36,
          by + 14
        );
        ctx.restore();
        bx += 80;
      }
    }
  }

  function drawBanner(ctx, state) {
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

  window.MuseumRenderer = {
    render(ctx, lvl, state, playerRadius, nowMs) {
      const nowSec = nowMs / 1000;
      drawFloor(ctx, lvl, state, nowSec);
      drawExit(ctx, lvl.exit, state.exitUnlocked, nowSec);
      drawCameras(ctx, state.cameras, lvl.walls);
      drawLasers(ctx, state.lasers, nowSec);
      drawGates(ctx, state.gates, nowSec);
      drawSwitches(ctx, state.switches, nowSec);
      drawWalls(ctx, lvl.walls);

      drawKeycards(ctx, state.keycards, nowSec);
      drawGems(ctx, state.gems, nowSec);

      for (const art of state.artifacts) {
        if (!art.collected) {
          drawArtifactSprite(ctx, art, nowSec);
        }
      }

      for (const b of state.blockers) {
        drawBlocker(ctx, b);
      }

      drawPlayer(ctx, state.player, playerRadius);
      drawObjectivePointer(ctx, lvl, state, nowSec);
      drawParticlesAndPopups(ctx, state);
      drawVignetteAndKeyBadges(ctx, lvl, state, nowSec);
      drawBanner(ctx, state);
    }
  };
})();
