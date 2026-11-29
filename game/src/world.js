// TUMBLEWORKS — challenges, scoring and demo scenes.
// One clear job: know what "done" means and how the player is doing.

import { CHALLENGES, GROUND_Y, WORLD_WIDTH, BUDGET_START } from "./config.js";
import { createParticle, createConstraint } from "./physics.js";
import { buildBeam, buildPlank, buildWheel, buildBalloon, buildBomb, buildBall, buildCrate, assemblePart, weldEndpoints, partCenter } from "./parts.js";

export function createGameState() {
  return {
    budget: BUDGET_START,
    partsBuilt: 0,
    collapses: 0,
    stars: { tower: false, bridge: false, launch: false },
    bestHeight: 0,
    bestReach: 0,
    message: "",
    messageTimer: 0,
    challenge: "tower",
    time: 0,
    brokenTotal: 0,
  };
}

export function challengeProgress(state, parts) {
  const result = { tower: 0, bridge: 0, launch: 0 };
  // Only things the player builds or rolls count: beams, planks, wheels,
  // balls and crates. Balloons, ropes, anchors and bombs never score.
  const scoring = new Set(["beam", "plank", "wheel", "ball", "crate"]);
  for (const part of parts) {
    if (!scoring.has(part.kind)) continue;
    const c = partCenter(part);
    for (const p of part.particles) {
      const height = GROUND_Y - p.y;
      if (height > state.bestHeight) state.bestHeight = height;
    }
    if (c.y < CHALLENGES.star.y + CHALLENGES.star.radius + 40 && Math.abs(c.x - CHALLENGES.star.x) < 120) {
      result.tower = Math.max(result.tower, 1 - Math.max(0, c.y - CHALLENGES.star.y) / 500);
    }
    if (c.x > CHALLENGES.gap.right && c.y > GROUND_Y - 120) {
      result.bridge = 1;
    } else if (c.x > CHALLENGES.gap.left && c.y > GROUND_Y - 120) {
      result.bridge = Math.max(result.bridge, (c.x - CHALLENGES.gap.left) / (CHALLENGES.gap.right - CHALLENGES.gap.left));
    }
    const d = Math.hypot(c.x - CHALLENGES.target.x, c.y - CHALLENGES.target.y);
    if (d < CHALLENGES.target.radius) result.launch = 1;
    else result.launch = Math.max(result.launch, 1 - Math.min(1, d / 700));
  }
  return result;
}

export function checkStars(state, parts) {
  const progress = challengeProgress(state, parts);
  if (!state.stars.tower && progress.tower >= 0.96) {
    state.stars.tower = true;
    setMessage(state, "STAR REACHED! Your tower touched the sky star.");
  }
  if (!state.stars.bridge && progress.bridge >= 1) {
    state.stars.bridge = true;
    setMessage(state, "GAP CROSSED! A part rolled all the way over.");
  }
  if (!state.stars.launch && progress.launch >= 1) {
    state.stars.launch = true;
    setMessage(state, "TARGET HIT! The cart landed in the bullseye.");
  }
  return progress;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageTimer = 240;
}

export function starsEarned(state) {
  return Object.values(state.stars).filter(Boolean).length;
}

export function scoreSummary(state) {
  return {
    stars: starsEarned(state),
    partsBuilt: state.partsBuilt,
    collapses: state.collapses,
    bestHeight: Math.round(state.bestHeight),
    budgetLeft: state.budget,
  };
}

// ---- Demo scenes for play and for screenshots (game/src/shots.js calls these) ----

export function buildTowerDemo(physics, parts, rng, options = {}) {
  const { pinFeet = true } = options;
  // One truss tower, built as a single part: two columns of shared particles
  // joined by horizontals and diagonals, so it stands as one structure.
  const baseY = GROUND_Y;
  const levels = 10;
  const step = 52;
  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= levels; i++) {
    const y = baseY - i * step;
    leftPts.push(createParticle(250 + i * 8, y, { radius: 5, mass: 1, kind: "wood" }));
    rightPts.push(createParticle(590 - i * 8, y, { radius: 5, mass: 1, kind: "wood" }));
  }
  const particles = [...leftPts, ...rightPts];
  const constraints = [];
  for (let i = 0; i < levels; i++) {
    constraints.push(createConstraint(leftPts[i], leftPts[i + 1], { kind: "beam", stiff: 0.95 }));
    constraints.push(createConstraint(rightPts[i], rightPts[i + 1], { kind: "beam", stiff: 0.95 }));
    constraints.push(createConstraint(leftPts[i], rightPts[i], { kind: "beam", stiff: 0.9 }));
    constraints.push(createConstraint(leftPts[i], rightPts[i + 1], { kind: "beam", stiff: 0.6 }));
    constraints.push(createConstraint(rightPts[i], leftPts[i + 1], { kind: "beam", stiff: 0.6 }));
  }
  constraints.push(createConstraint(leftPts[levels], rightPts[levels], { kind: "beam", stiff: 0.9 }));
  const tower = assemblePart(physics, "beam", particles, constraints, { x: 420, y: baseY - 260 });
  // The tower stands on pinned feet, so its base cannot slide out from
  // under it. The collapse scene skips the pins, so the tower can fall.
  if (pinFeet) {
    leftPts[0].pinned = true;
    rightPts[0].pinned = true;
    leftPts[0].px = leftPts[0].x;
    leftPts[0].py = leftPts[0].y;
    rightPts[0].px = rightPts[0].x;
    rightPts[0].py = rightPts[0].y;
  }
  parts.push(tower);
  const top = buildPlank(physics, 320, baseY - 520, 520, baseY - 520);
  if (top) {
    parts.push(top);
    weldEndpoints(physics, parts, top);
  }
  const ball = buildBall(physics, 420, baseY - 544);
  if (ball) parts.push(ball);
  const wheel = buildWheel(physics, 150, baseY - 60);
  if (wheel) parts.push(wheel);
  const balloon = buildBalloon(physics, 620, 420);
  if (balloon) parts.push(balloon);
  return parts;
}

export function buildCollapseDemo(physics, parts, rng) {
  buildTowerDemo(physics, parts, rng, { pinFeet: false });
  // The bomb sits mid-tower so the blast takes the middle out and the top topples.
  const bomb = buildBomb(physics, 420, GROUND_Y - 260);
  if (bomb) {
    bomb.armed = true;
    bomb.timer = 140;
    parts.push(bomb);
  }
  const crate = buildCrate(physics, 620, GROUND_Y - 120);
  if (crate) parts.push(crate);
  return parts;
}

export function buildBridgeDemo(physics, parts, rng) {
  // A bridge over the pit carried by posts: one flat road of beam particles
  // at ground level (so a wheel rolls straight on), triangulated over the
  // pit by a bottom chord with diagonals, and held up by four posts that
  // stand on the pit floor. A triangulated truss holds; a bare chain folds.
  const gap = CHALLENGES.gap;
  const leftX = gap.left - 160;
  const rightX = gap.right + 160;
  const midX = (gap.left + gap.right) / 2;
  const roadCount = 38;
  const road = [];
  for (let i = 0; i < roadCount; i++) {
    const x = leftX + (i / (roadCount - 1)) * (rightX - leftX);
    // Just-touching, light road particles: a continuous surface with no
    // stored compression to squeeze a rolling wheel forward.
    road.push(createParticle(x, GROUND_Y - 6, { radius: 8, mass: 0.8, kind: "plank" }));
  }
  const chordCount = 7;
  const chord = [];
  for (let j = 0; j < chordCount; j++) {
    const x = gap.left + (j / (chordCount - 1)) * (gap.right - gap.left);
    chord.push(createParticle(x, GROUND_Y + 26, { radius: 5, mass: 1, kind: "wood" }));
  }
  const postXs = [720, 800, 880, 960];
  const posts = [];
  for (const px of postXs) {
    const column = [];
    const topIndex = Math.round(((px - leftX) / (rightX - leftX)) * (roadCount - 1));
    for (let y = GROUND_Y - 6; y <= 784; y += 16) {
      if (y === GROUND_Y - 6) column.push(road[topIndex]);
      else column.push(createParticle(px, y, { radius: 5, mass: 1, kind: "wood" }));
    }
    posts.push(column);
  }
  const particles = [...road, ...chord];
  for (const column of posts) {
    for (const p of column) {
      if (!particles.includes(p)) particles.push(p);
    }
  }
  const constraints = [];
  for (let i = 0; i < roadCount - 1; i++) {
    constraints.push(createConstraint(road[i], road[i + 1], { kind: "beam", stiff: 1, breakAt: 0.3 }));
  }
  for (let i = 0; i < roadCount - 2; i++) {
    constraints.push(createConstraint(road[i], road[i + 2], { kind: "beam", stiff: 0.8, breakAt: 0.3 }));
  }
  for (let i = 0; i < roadCount - 3; i++) {
    constraints.push(createConstraint(road[i], road[i + 3], { kind: "beam", stiff: 0.6, breakAt: 0.3 }));
  }
  for (let j = 0; j < chordCount - 1; j++) {
    constraints.push(createConstraint(chord[j], chord[j + 1], { kind: "beam", stiff: 0.95, breakAt: 0.3 }));
  }
  for (let j = 0; j < chordCount; j++) {
    const nearest = Math.round(((chord[j].x - leftX) / (rightX - leftX)) * (roadCount - 1));
    constraints.push(createConstraint(chord[j], road[nearest], { kind: "beam", stiff: 0.9, breakAt: 0.3 }));
    if (nearest + 1 < roadCount) constraints.push(createConstraint(chord[j], road[nearest + 1], { kind: "beam", stiff: 0.6, breakAt: 0.3 }));
    if (nearest - 1 >= 0) constraints.push(createConstraint(chord[j], road[nearest - 1], { kind: "beam", stiff: 0.6, breakAt: 0.3 }));
  }
  for (const column of posts) {
    for (let i = 0; i < column.length - 1; i++) {
      constraints.push(createConstraint(column[i], column[i + 1], { kind: "beam", stiff: 0.95, breakAt: 0.3 }));
    }
    for (let i = 0; i < column.length - 2; i++) {
      constraints.push(createConstraint(column[i], column[i + 2], { kind: "beam", stiff: 0.7, breakAt: 0.3 }));
    }
    const top = column[0];
    const topIndex = road.indexOf(top);
    if (topIndex > 0) constraints.push(createConstraint(column[1], road[topIndex - 1], { kind: "beam", stiff: 0.8, breakAt: 0.3 }));
    if (topIndex < roadCount - 1) constraints.push(createConstraint(column[1], road[topIndex + 1], { kind: "beam", stiff: 0.8, breakAt: 0.3 }));
  }
  const bridge = assemblePart(physics, "beam", particles, constraints, { x: midX, y: GROUND_Y });
  // Anchor the abutments: the road ends are pinned so the wheel's impact
  // cannot shove the whole bridge sideways.
  road[0].pinned = true;
  road[roadCount - 1].pinned = true;
  road[0].px = road[0].x;
  road[0].py = road[0].y;
  road[roadCount - 1].px = road[roadCount - 1].x;
  road[roadCount - 1].py = road[roadCount - 1].y;
  // Anchor the road at each post top, so the spans cannot sag into a
  // half-pipe that launches the wheel across.
  for (const column of posts) {
    const top = column[0];
    top.pinned = true;
    top.px = top.x;
    top.py = top.y;
  }
  parts.push(bridge);
  // A ball rolls across the bridge: one 30 px particle, too wide to slip
  // through any gap the road chain can open under it, so the crossing is
  // reliable. It starts resting on the road, then rolls right.
  const ball = buildBall(physics, 700, GROUND_Y - 29);
  if (ball) {
    ball.particles[0].px -= 2.5;
    parts.push(ball);
  }
  const balloon = buildBalloon(physics, 1120, 300);
  if (balloon) parts.push(balloon);
  return parts;
}

export function buildLaunchDemo(physics, parts, rng) {
  const ball = buildBall(physics, 420, GROUND_Y - 200);
  if (ball) {
    ball.particles[0].px -= 3;
    ball.particles[0].py -= 2;
    parts.push(ball);
  }
  const ramp = buildPlank(physics, 180, GROUND_Y - 10, 420, GROUND_Y - 150);
  if (ramp) parts.push(ramp);
  const crate = buildCrate(physics, 1100, GROUND_Y - 120);
  if (crate) parts.push(crate);
  return parts;
}

export { WORLD_WIDTH };
