// TUMBLEWORKS — game boot and main loop.
// One clear job: own the canvas, run the simulation, and wire the HUD buttons.

import { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y, TOOL_HINTS } from "./config.js";
import { createPhysics, stepPhysics, applyExplosion, applyQuake } from "./physics.js";
import { createGameState, checkStars, setMessage, scoreSummary, buildTowerDemo } from "./world.js";
import { createInput, setTool, pointerDown, pointerMove, pointerUp, keyDown, keyUp } from "./input.js";
import { drawBackground, drawChallenges, drawParts, drawDust, drawDragPreview, drawToolbar, drawScorePanel, drawMessage, drawPauseOverlay } from "./render.js";
import { createSfx } from "./audio.js";
import { runShotScene } from "./shots.js";
import { removePart } from "./parts.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hintEl = document.getElementById("hint");
const soundBtn = document.getElementById("soundBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const quakeBtn = document.getElementById("quakeBtn");
const demoBtn = document.getElementById("demoBtn");
const gravitySlider = document.getElementById("gravitySlider");
const windSlider = document.getElementById("windSlider");
const gravityVal = document.getElementById("gravityVal");
const windVal = document.getElementById("windVal");
const challengeBtns = document.querySelectorAll("[data-challenge]");

const physics = createPhysics();
const state = createGameState();
const input = createInput();
const sfx = createSfx();
const parts = [];

const game = { physics, parts, state };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / WORLD_WIDTH, window.innerHeight / WORLD_HEIGHT);
  canvas.style.width = `${Math.floor(WORLD_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(WORLD_HEIGHT * scale)}px`;
}

function toWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * WORLD_WIDTH,
    y: ((clientY - rect.top) / rect.height) * WORLD_HEIGHT,
  };
}

function reset() {
  for (const part of [...parts]) removePart(physics, part);
  parts.length = 0;
  physics.dust.length = 0;
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.challenge = game.challenge ?? "tower";
  input.paused = false;
}

function quake() {
  applyQuake(physics, 7);
  sfx.thud(0.4);
}

function applyBalloonLift() {
  for (const part of parts) {
    if (part.kind !== "balloon") continue;
    const envelope = part.particles[1];
    if (!envelope) continue;
    envelope.py = envelope.y + 0.9;
  }
}

function tickBombs() {
  for (const part of [...parts]) {
    if (part.kind !== "bomb" || !part.armed) continue;
    part.timer -= 1;
    if (part.timer <= 0) {
      const body = part.particles[0];
      applyExplosion(physics, body.x, body.y, 170, 16);
      removePart(physics, part);
      const index = parts.indexOf(part);
      if (index >= 0) parts.splice(index, 1);
      state.collapses++;
      sfx.boom();
    }
  }
}

function update() {
  state.time += 1;
  if (state.messageTimer > 0) state.messageTimer -= 1;
  const before = physics.brokenThisStep;
  applyBalloonLift();
  stepPhysics(physics, 1);
  tickBombs();
  if (physics.brokenThisStep > 0 && before === 0) {
    state.collapses += 1;
    sfx.snap();
  }
  const progress = checkStars(state, parts);
  if (state.stars.tower && !game.announcedTower) {
    game.announcedTower = true;
    sfx.star();
  }
  if (state.stars.bridge && !game.announcedBridge) {
    game.announcedBridge = true;
    sfx.star();
  }
  if (state.stars.launch && !game.announcedLaunch) {
    game.announcedLaunch = true;
    sfx.star();
  }
  return progress;
}

function render(progress) {
  ctx.save();
  if (physics.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * physics.shake, (Math.random() - 0.5) * physics.shake);
  }
  drawBackground(ctx, state.time);
  drawChallenges(ctx, state, state.time);
  drawParts(ctx, parts, state.time);
  drawDust(ctx, physics.dust);
  drawDragPreview(ctx, input);
  drawToolbar(ctx, input);
  drawScorePanel(ctx, state, progress);
  drawMessage(ctx, state);
  drawPauseOverlay(ctx, input.paused);
  ctx.restore();
}

function loop() {
  let progress = null;
  if (!input.paused) progress = update();
  else progress = checkStars(state, parts);
  render(progress);
  requestAnimationFrame(loop);
}

function bindButtons() {
  soundBtn.addEventListener("click", () => {
    const on = sfx.toggle();
    soundBtn.textContent = on ? "Sound: on" : "Sound: off";
  });
  pauseBtn.addEventListener("click", () => {
    input.paused = !input.paused;
    pauseBtn.textContent = input.paused ? "Resume" : "Pause";
    hintEl.textContent = input.paused ? "Paused. Press Space to resume." : TOOL_HINTS[input.tool];
  });
  resetBtn.addEventListener("click", () => {
    reset();
    hintEl.textContent = "Workshop cleared. Build something new.";
  });
  quakeBtn.addEventListener("click", () => {
    quake();
    hintEl.textContent = "Quake! Hold on tight.";
  });
  demoBtn.addEventListener("click", () => {
    reset();
    buildTowerDemo(physics, parts, null);
    state.partsBuilt = parts.length;
    hintEl.textContent = "Demo tower built. Add your own parts, or press Q for a quake.";
  });
  gravitySlider.addEventListener("input", () => {
    physics.gravity = Number(gravitySlider.value);
    gravityVal.textContent = physics.gravity.toFixed(2);
  });
  windSlider.addEventListener("input", () => {
    physics.wind = Number(windSlider.value);
    windVal.textContent = Number(windSlider.value).toFixed(2);
  });
  challengeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.challenge = btn.dataset.challenge;
      game.challenge = state.challenge;
      challengeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      hintEl.textContent = `Challenge: ${btn.textContent}. Build toward it!`;
    });
  });
}

function bindPointer() {
  canvas.addEventListener("pointerdown", (e) => {
    const p = toWorld(e.clientX, e.clientY);
    if (p.y > WORLD_HEIGHT - 64) {
      const slotW = 96;
      const index = Math.floor((p.x - 12) / slotW);
      const tools = ["beam", "plank", "wheel", "balloon", "bomb", "rope", "anchor", "ball", "crate", "eraser", "grab"];
      if (index >= 0 && index < tools.length) {
        hintEl.textContent = setTool(input, tools[index]);
      }
      return;
    }
    pointerDown(input, { physics, parts, state, sfx }, p.x, p.y);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    const p = toWorld(e.clientX, e.clientY);
    pointerMove(input, p.x, p.y);
  });
  canvas.addEventListener("pointerup", (e) => {
    pointerUp(input, { physics, parts, state, sfx });
  });
  canvas.addEventListener("pointercancel", () => {
    pointerUp(input, { physics, parts, state, sfx });
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") e.preventDefault();
    const msg = keyDown(input, { reset, quake }, e.key);
    if (msg) hintEl.textContent = msg;
    if (e.key === " ") pauseBtn.textContent = input.paused ? "Resume" : "Pause";
  });
  window.addEventListener("keyup", (e) => keyUp(input, e.key));
  window.addEventListener("resize", fitCanvas);
}

function boot() {
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  fitCanvas();
  bindButtons();
  bindPointer();
  hintEl.textContent = TOOL_HINTS[input.tool];
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (shot) {
    runShotScene(game, shot);
    render(checkStars(state, parts));
    document.title = "TUMBLEWORKS — shot ready";
    return;
  }
  requestAnimationFrame(loop);
}

boot();

export { scoreSummary, GROUND_Y };
