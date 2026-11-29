// TUMBLEWORKS — canvas rendering.
// One clear job: draw the workshop, the parts, the dust and the HUD text on the canvas.

import { COLORS, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT, CHALLENGES, TOOL_ORDER, TOOL_LABELS, PART_COST } from "./config.js";
import { partCenter } from "./parts.js";

export function drawBackground(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + time * 0.08) % (WORLD_WIDTH + 240)) - 120;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 8, 48, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#3c5a78";
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 470);
  ctx.lineTo(360, 560);
  ctx.lineTo(560, 500);
  ctx.lineTo(760, 560);
  ctx.lineTo(960, 480);
  ctx.lineTo(1160, 560);
  ctx.lineTo(1280, 520);
  ctx.lineTo(1280, WORLD_HEIGHT);
  ctx.lineTo(0, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.groundTop;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 10);
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y + 10, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y - 10);
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (let x = 20; x < WORLD_WIDTH; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 18);
    ctx.lineTo(x + 24, GROUND_Y + 52);
    ctx.stroke();
  }
}

export function drawChallenges(ctx, state, time) {
  const star = CHALLENGES.star;
  const pulse = 1 + Math.sin(time / 240) * 0.08;
  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = state.stars.tower ? "#ffe98a" : COLORS.star;
  ctx.strokeStyle = "#a87b00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 34 : 15;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("REACH THE STAR", star.x, star.y - 52);

  const gap = CHALLENGES.gap;
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(gap.left, GROUND_Y, gap.right - gap.left, WORLD_HEIGHT - GROUND_Y);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("BRIDGE THE GAP", (gap.left + gap.right) / 2, GROUND_Y - 84);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(gap.left, GROUND_Y - 70);
  ctx.lineTo(gap.right, GROUND_Y - 70);
  ctx.stroke();
  ctx.setLineDash([]);

  const target = CHALLENGES.target;
  ctx.save();
  ctx.translate(target.x, target.y);
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.arc(0, 0, target.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.arc(0, 0, target.radius * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.arc(0, 0, target.radius * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("LAUNCH THE CART", target.x - 40, target.y - target.radius - 14);
}

function drawBeam(ctx, a, b) {
  ctx.strokeStyle = COLORS.woodDark;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.strokeStyle = COLORS.wood;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.fillStyle = COLORS.woodDark;
  ctx.beginPath();
  ctx.arc(a.x, a.y, 4, 0, Math.PI * 2);
  ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlank(ctx, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 9;
  const ny = (dx / len) * 9;
  ctx.fillStyle = COLORS.plank;
  ctx.strokeStyle = COLORS.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(a.x + nx, a.y + ny);
  ctx.lineTo(b.x + nx, b.y + ny);
  ctx.lineTo(b.x - nx, b.y - ny);
  ctx.lineTo(a.x - nx, a.y - ny);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(138,95,44,0.7)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function drawRope(ctx, a, b) {
  ctx.strokeStyle = COLORS.rope;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function drawWheel(ctx, part) {
  const c = partCenter(part);
  ctx.fillStyle = COLORS.wheel;
  ctx.strokeStyle = COLORS.steelDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c.x, c.y, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.steel;
  ctx.lineWidth = 4;
  const hub = part.particles[0];
  for (let i = 1; i < part.particles.length; i++) {
    const r = part.particles[i];
    ctx.beginPath();
    ctx.moveTo(hub.x, hub.y);
    ctx.lineTo(r.x, r.y);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.wheelHub;
  ctx.beginPath();
  ctx.arc(hub.x, hub.y, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawBalloon(ctx, part) {
  const envelope = part.particles[1];
  const knot = part.particles[0];
  ctx.strokeStyle = COLORS.rope;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(knot.x, knot.y);
  ctx.lineTo(envelope.x, envelope.y + 18);
  ctx.stroke();
  const grad = ctx.createRadialGradient(envelope.x - 8, envelope.y - 10, 4, envelope.x, envelope.y, 26);
  grad.addColorStop(0, "#f47a52");
  grad.addColorStop(1, COLORS.balloonDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(envelope.x, envelope.y, 24, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.balloonDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.ellipse(envelope.x - 8, envelope.y - 10, 6, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBomb(ctx, part, time) {
  const body = part.particles[0];
  const fuse = part.particles[1];
  ctx.strokeStyle = "#ffb03a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(body.x, body.y - 10);
  ctx.lineTo(fuse.x, fuse.y);
  ctx.stroke();
  if (part.armed) {
    const flicker = 3 + Math.sin(time / 40) * 2;
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath();
    ctx.arc(fuse.x, fuse.y, flicker + 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.bomb;
  ctx.beginPath();
  ctx.arc(body.x, body.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#555b66";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("!", body.x, body.y + 4);
}

function drawBall(ctx, part) {
  const p = part.particles[0];
  const grad = ctx.createRadialGradient(p.x - 5, p.y - 6, 2, p.x, p.y, 16);
  grad.addColorStop(0, "#8ec9f2");
  grad.addColorStop(1, "#2b6ea8");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1d4e78";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawCrate(ctx, part) {
  const pts = part.particles;
  // A crate is 36 px across; if its corners have flown far apart the box
  // has shattered, so draw the four corner pieces instead of one giant
  // board stretched across the screen.
  let maxEdge = 0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    maxEdge = Math.max(maxEdge, Math.hypot(b.x - a.x, b.y - a.y));
  }
  if (maxEdge > 90) {
    ctx.fillStyle = COLORS.crate;
    for (const p of pts) ctx.fillRect(p.x - 6, p.y - 6, 12, 12);
    return;
  }
  ctx.fillStyle = COLORS.crate;
  ctx.strokeStyle = "#6e4520";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(110,69,32,0.8)";
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  ctx.lineTo(pts[2].x, pts[2].y);
  ctx.moveTo(pts[1].x, pts[1].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.stroke();
}

function drawAnchorMark(ctx, part) {
  for (const p of part.particles) {
    if (!p.pinned) continue;
    ctx.fillStyle = COLORS.anchor;
    ctx.strokeStyle = "#8a6400";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8a6400";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawParts(ctx, parts, time) {
  for (const part of parts) {
    if (part.kind === "beam") {
      // Broken constraints stay on the part's own list even after the
      // physics engine drops them; never draw a beam that has snapped.
      for (const c of part.constraints) if (!c.broken) drawBeam(ctx, c.a, c.b);
    } else if (part.kind === "plank") {
      const top = part.particles.slice(0, part.particles.length / 2);
      // If the plank has snapped apart, its particles scatter far beyond
      // its built length; drawing it then makes a board stretched across
      // the screen, so skip it entirely.
      const built = Math.hypot(part.x2 - part.x1, part.y2 - part.y1);
      const span = Math.hypot(top[top.length - 1].x - top[0].x, top[top.length - 1].y - top[0].y);
      if (built > 0 && span > 1.5 * built) continue;
      for (let i = 0; i < top.length - 1; i++) {
        // A plank that has snapped apart must not draw as one stretched
        // board between two particles that flew far from each other.
        if (Math.hypot(top[i + 1].x - top[i].x, top[i + 1].y - top[i].y) > 100) continue;
        drawPlank(ctx, top[i], top[i + 1]);
      }
    } else if (part.kind === "rope") {
      for (const c of part.constraints) if (!c.broken) drawRope(ctx, c.a, c.b);
    } else if (part.kind === "wheel") {
      drawWheel(ctx, part);
    } else if (part.kind === "balloon") {
      drawBalloon(ctx, part);
    } else if (part.kind === "bomb") {
      drawBomb(ctx, part, time);
    } else if (part.kind === "ball") {
      drawBall(ctx, part);
    } else if (part.kind === "crate") {
      drawCrate(ctx, part);
    }
    drawAnchorMark(ctx, part);
  }
}

export function drawDust(ctx, dust) {
  for (const d of dust) {
    ctx.fillStyle = `rgba(203,180,147,${Math.max(0, d.life / d.maxLife)})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawDragPreview(ctx, input) {
  if (!input.dragStart || !input.dragCurrent) return;
  const { x: x1, y: y1 } = input.dragStart;
  const { x: x2, y: y2 } = input.dragCurrent;
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${Math.round(Math.hypot(x2 - x1, y2 - y1))} px`, x2 + 10, y2 - 10);
}

export function drawToolbar(ctx, input) {
  const barY = WORLD_HEIGHT - 64;
  ctx.fillStyle = "rgba(20,26,34,0.88)";
  ctx.fillRect(0, barY, WORLD_WIDTH, 64);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, barY, WORLD_WIDTH, 2);
  const slotW = 96;
  const startX = 12;
  TOOL_ORDER.forEach((tool, i) => {
    const x = startX + i * slotW;
    const active = input.tool === tool;
    ctx.fillStyle = active ? "#e8b23a" : "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.roundRect(x, barY + 8, slotW - 8, 48, 8);
    ctx.fill();
    ctx.fillStyle = active ? "#1d2733" : "#ffffff";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(TOOL_LABELS[tool], x + (slotW - 8) / 2, barY + 28);
    ctx.fillStyle = active ? "#1d2733" : "rgba(255,255,255,0.65)";
    ctx.font = "11px system-ui, sans-serif";
    const cost = PART_COST[tool];
    const key = i < 9 ? String(i + 1) : i === 9 ? "0" : "—";
    ctx.fillText(cost ? `${cost} pts · ${key}` : `key ${key}`, x + (slotW - 8) / 2, barY + 46);
  });
}

export function drawScorePanel(ctx, state, progress) {
  const x = 16;
  const y = 16;
  ctx.fillStyle = "rgba(20,26,34,0.85)";
  ctx.beginPath();
  ctx.roundRect(x, y, 250, 132, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("TUMBLEWORKS", x + 14, y + 26);
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = "#ffd94d";
  ctx.fillText(`★ ${state.stars.tower ? "●" : "○"} Star   ★ ${state.stars.bridge ? "●" : "○"} Bridge   ★ ${state.stars.launch ? "●" : "○"} Target`, x + 14, y + 50);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`Budget: ${state.budget} pts   Parts: ${state.partsBuilt}`, x + 14, y + 72);
  ctx.fillText(`Best height: ${Math.round(state.bestHeight)} px   Collapses: ${state.collapses}`, x + 14, y + 94);
  const active = state.challenge;
  ctx.fillStyle = "#9fc7e8";
  ctx.fillText(`Challenge: ${active === "tower" ? "Reach the Star" : active === "bridge" ? "Bridge the Gap" : "Launch the Cart"}`, x + 14, y + 116);
  const pct = Math.round((progress?.[active] ?? 0) * 100);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 122 - 8, 120, 6, 3);
  ctx.fill();
  ctx.fillStyle = "#4fa3e0";
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 122 - 8, Math.max(4, 120 * pct / 100), 6, 3);
  ctx.fill();
}

export function drawMessage(ctx, state) {
  if (state.messageTimer <= 0 || !state.message) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.messageTimer / 40);
  ctx.fillStyle = "rgba(20,26,34,0.9)";
  const w = ctx.measureText(state.message).width + 36;
  ctx.beginPath();
  ctx.roundRect((WORLD_WIDTH - w) / 2, 56, w, 40, 10);
  ctx.fill();
  ctx.fillStyle = "#ffd94d";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.message, WORLD_WIDTH / 2, 82);
  ctx.restore();
}

export function drawPauseOverlay(ctx, paused) {
  if (!paused) return;
  ctx.fillStyle = "rgba(10,14,20,0.55)";
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PAUSED", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 10);
  ctx.font = "16px system-ui, sans-serif";
  ctx.fillText("Press Space to resume", WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 26);
}
