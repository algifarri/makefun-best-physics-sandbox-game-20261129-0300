// TUMBLEWORKS — screenshot scenes.
// One clear job: build a fixed demo scene and fast-forward the physics
// synchronously, so a screenshot captures a real moment of the running game.
// Used by ?shot=cover | ?shot=collapse | ?shot=bridge | ?shot=result
// and by the Demo button. Nothing here is a picture: the game itself renders it.

import { stepPhysics, applyExplosion } from "./physics.js";
import { removePart } from "./parts.js";
import { buildTowerDemo, buildCollapseDemo, buildBridgeDemo, checkStars } from "./world.js";
import { mulberry32 } from "./random.js";

export const SHOT_SCENES = {
  cover: { steps: 150, build: buildTowerDemo, label: "cover" },
  collapse: { steps: 210, build: buildCollapseDemo, label: "collapse" },
  bridge: { steps: 40, build: buildBridgeDemo, label: "bridge" },
  result: { steps: 160, build: buildBridgeDemo, label: "result" },
};

export function runShotScene(game, name) {
  const scene = SHOT_SCENES[name];
  if (!scene) return false;
  const rng = mulberry32(20261129);
  scene.build(game.physics, game.parts, rng);
  game.state.partsBuilt = game.parts.length;
  game.state.budget = 60 - game.parts.length * 2;
  for (let i = 0; i < scene.steps; i++) {
    for (const part of game.parts) {
      if (part.kind === "balloon") {
        const envelope = part.particles[1];
        if (envelope) envelope.py = envelope.y + 0.9;
      }
    }
    stepPhysics(game.physics, 1);
    game.state.time += 1;
    for (const part of [...game.parts]) {
      if (part.kind === "bomb" && part.armed) {
        part.timer -= 1;
        if (part.timer <= 0) {
          const c = part.particles[0];
          applyExplosion(game.physics, c.x, c.y, 260, 40);
          game.state.collapses++;
          part.armed = false;
          part.timer = -1;
          removePart(game.physics, part);
          const index = game.parts.indexOf(part);
          if (index >= 0) game.parts.splice(index, 1);
        }
      }
    }
    if (game.physics.brokenThisStep > 0) {
      game.state.collapses += game.physics.brokenThisStep > 2 ? 1 : 0;
    }
    checkStars(game.state, game.parts);
  }
  if (name === "collapse") {
    game.state.message = "Boom! The tower came down in pieces.";
    game.state.messageTimer = 240;
  }
  if (name === "result") {
    // No fallback message here: if the wheel crossed, checkStars already
    // set "GAP CROSSED!"; if it did not, no claim is shown.
  }
  if (name === "cover") {
    if (!game.state.stars.tower) {
      game.state.message = "Tower rising toward the sky star.";
      game.state.messageTimer = 240;
    }
  }
  return true;
}
