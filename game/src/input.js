// TUMBLEWORKS — mouse and keyboard input.
// One clear job: turn pointer gestures into build actions on the canvas.

import { PART_COST, TOOL_HINTS } from "./config.js";
import { buildBeam, buildPlank, buildWheel, buildBalloon, buildBomb, buildRope, buildAnchor, buildBall, buildCrate, removePart, weldEndpoints } from "./parts.js";

export function createInput() {
  return {
    tool: "beam",
    mouseX: 0,
    mouseY: 0,
    down: false,
    dragStart: null,
    dragCurrent: null,
    grabbed: null,
    grabOffset: { x: 0, y: 0 },
    paused: false,
    keys: new Set(),
  };
}

export function setTool(input, tool) {
  input.tool = tool;
  input.dragStart = null;
  input.dragCurrent = null;
  input.grabbed = null;
  return TOOL_HINTS[tool] ?? "";
}

export function nearestPart(parts, x, y, maxDist = 40) {
  let best = null;
  let bestDist = maxDist;
  for (const part of parts) {
    for (const p of part.particles) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = part;
      }
    }
  }
  return best;
}

export function nearestParticle(parts, x, y, maxDist = 40) {
  let best = null;
  let bestDist = maxDist;
  for (const part of parts) {
    for (const p of part.particles) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
  }
  return best;
}

function spendBudget(state, tool) {
  const cost = PART_COST[tool] ?? 0;
  if (state.budget < cost) return false;
  state.budget -= cost;
  return true;
}

export function placeAt(input, ctx, x, y) {
  const { physics, parts, state, sfx } = ctx;
  const tool = input.tool;
  if (tool === "beam" || tool === "plank" || tool === "rope") return null;
  if (tool === "eraser") {
    const part = nearestPart(parts, x, y, 46);
    if (part) {
      removePart(physics, part);
      const index = parts.indexOf(part);
      if (index >= 0) parts.splice(index, 1);
      state.budget = Math.min(60, state.budget + 1);
      sfx?.pop();
    }
    return null;
  }
  if (tool === "anchor") {
    const part = nearestPart(parts, x, y, 60);
    if (part && spendBudget(state, "anchor")) {
      const anchor = buildAnchor(physics, x, y, part);
      if (anchor) {
        parts.push(anchor);
        sfx?.pin();
        return anchor;
      }
      state.budget += PART_COST.anchor;
    }
    return null;
  }
  if (tool === "bomb") {
    const existing = nearestPart(parts, x, y, 30);
    if (existing && existing.kind === "bomb" && !existing.armed) {
      existing.armed = true;
      existing.timer = 50;
      sfx?.fuse();
      return existing;
    }
  }
  if (!spendBudget(state, tool)) return null;
  let part = null;
  if (tool === "wheel") part = buildWheel(physics, x, y);
  else if (tool === "balloon") part = buildBalloon(physics, x, y);
  else if (tool === "bomb") part = buildBomb(physics, x, y);
  else if (tool === "ball") part = buildBall(physics, x, y);
  else if (tool === "crate") part = buildCrate(physics, x, y);
  if (part) {
    parts.push(part);
    state.partsBuilt++;
    weldEndpoints(physics, parts, part);
    sfx?.place();
  } else {
    state.budget += PART_COST[tool];
  }
  return part;
}

export function finishDrag(input, ctx) {
  const { physics, parts, state, sfx } = ctx;
  const start = input.dragStart;
  const end = input.dragCurrent;
  input.dragStart = null;
  input.dragCurrent = null;
  if (!start || !end) return null;
  const tool = input.tool;
  if (tool !== "beam" && tool !== "plank" && tool !== "rope") return null;
  if (Math.hypot(end.x - start.x, end.y - start.y) < 24) return null;
  if (!spendBudget(state, tool)) return null;
  let part = null;
  if (tool === "beam") part = buildBeam(physics, start.x, start.y, end.x, end.y);
  else if (tool === "plank") part = buildPlank(physics, start.x, start.y, end.x, end.y);
  else if (tool === "rope") part = buildRope(physics, start.x, start.y, end.x, end.y);
  if (part) {
    parts.push(part);
    state.partsBuilt++;
    weldEndpoints(physics, parts, part);
    sfx?.place();
  } else {
    state.budget += PART_COST[tool];
  }
  return part;
}

export function pointerDown(input, ctx, x, y) {
  input.down = true;
  input.mouseX = x;
  input.mouseY = y;
  if (input.tool === "grab") {
    const p = nearestParticle(ctx.parts, x, y, 46);
    if (p) {
      input.grabbed = p;
      input.grabOffset = { x: p.x - x, y: p.y - y };
    }
    return;
  }
  if (input.tool === "beam" || input.tool === "plank" || input.tool === "rope") {
    input.dragStart = { x, y };
    input.dragCurrent = { x, y };
    return;
  }
  placeAt(input, ctx, x, y);
}

export function pointerMove(input, x, y) {
  input.mouseX = x;
  input.mouseY = y;
  if (input.down && input.dragStart) input.dragCurrent = { x, y };
  if (input.down && input.grabbed) {
    const p = input.grabbed;
    const tx = x + input.grabOffset.x;
    const ty = y + input.grabOffset.y;
    p.px = p.x - (tx - p.x) * 0.4;
    p.py = p.y - (ty - p.y) * 0.4;
    p.x = tx;
    p.y = ty;
  }
}

export function pointerUp(input, ctx) {
  input.down = false;
  input.grabbed = null;
  finishDrag(input, ctx);
}

export function keyDown(input, ctx, key) {
  const k = key.toLowerCase();
  input.keys.add(k);
  const tools = ["beam", "plank", "wheel", "balloon", "bomb", "rope", "anchor", "ball", "crate", "eraser", "grab"];
  const index = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].indexOf(k);
  if (index >= 0 && index < tools.length) return setTool(input, tools[index]);
  if (k === " ") {
    input.paused = !input.paused;
    return input.paused ? "Paused. Press Space to resume." : "Running.";
  }
  if (k === "r") {
    ctx.reset();
    return "Workshop cleared. Build something new.";
  }
  if (k === "q") {
    ctx.quake();
    return "Quake! Hold on tight.";
  }
  return "";
}

export function keyUp(input, key) {
  input.keys.delete(key.toLowerCase());
}
