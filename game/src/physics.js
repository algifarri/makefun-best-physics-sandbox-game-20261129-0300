// TUMBLEWORKS — verlet physics engine.
// One clear job: particles, distance constraints that can snap, and collisions.
// No library: points with previous positions, sticks between them, circles that push apart.

import { SIM, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT, CHALLENGES } from "./config.js";

export function createParticle(x, y, opts = {}) {
  return {
    x,
    y,
    px: opts.px ?? x,
    py: opts.py ?? y,
    pinned: !!opts.pinned,
    radius: opts.radius ?? 4,
    mass: opts.mass ?? 1,
    kind: opts.kind ?? "wood",
    id: opts.id ?? 0,
  };
}

export function createConstraint(a, b, opts = {}) {
  return {
    a,
    b,
    rest: opts.rest ?? Math.hypot(a.x - b.x, a.y - b.y),
    stiff: opts.stiff ?? 1,
    breakAt: opts.breakAt ?? SIM.breakStrain,
    kind: opts.kind ?? "beam",
    broken: false,
  };
}

export function createPhysics() {
  return {
    particles: [],
    constraints: [],
    dust: [],
    shake: 0,
    brokenThisStep: 0,
    gravity: SIM.gravity,
    wind: 0,
  };
}

export function addParticle(physics, particle) {
  physics.particles.push(particle);
  return particle;
}

export function addConstraint(physics, constraint) {
  physics.constraints.push(constraint);
  return constraint;
}

export function removeParticle(physics, particle) {
  const index = physics.particles.indexOf(particle);
  if (index >= 0) physics.particles.splice(index, 1);
  physics.constraints = physics.constraints.filter((c) => c.a !== particle && c.b !== particle);
}

export function spawnDust(physics, x, y, count, spread = 3) {
  for (let i = 0; i < count; i++) {
    physics.dust.push({
      x,
      y,
      vx: (Math.random() - 0.5) * spread,
      vy: -Math.random() * spread * 0.7,
      life: 28 + Math.random() * 22,
      maxLife: 50,
      size: 2 + Math.random() * 4,
    });
  }
}

function integrateParticles(physics, dt) {
  for (const p of physics.particles) {
    if (p.pinned) {
      p.px = p.x;
      p.py = p.y;
      continue;
    }
    const vx = (p.x - p.px) * SIM.airDrag;
    const vy = (p.y - p.py) * SIM.airDrag;
    p.px = p.x;
    p.py = p.y;
    p.x += vx + physics.wind * dt * dt;
    p.y += vy + physics.gravity * dt * dt;
  }
}

function solveConstraints(physics) {
  physics.brokenThisStep = 0;
  for (let iter = 0; iter < SIM.constraintIterations; iter++) {
    for (const c of physics.constraints) {
      if (c.broken) continue;
      const dx = c.b.x - c.a.x;
      const dy = c.b.y - c.a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const strain = Math.abs(dist - c.rest) / c.rest;
      if (strain > c.breakAt) {
        c.broken = true;
        physics.brokenThisStep++;
        spawnDust(physics, (c.a.x + c.b.x) / 2, (c.a.y + c.b.y) / 2, 6, 2.5);
        continue;
      }
      const diff = (dist - c.rest) / dist;
      const totalMass = c.a.mass + c.b.mass;
      const wa = c.a.pinned ? 0 : (c.b.mass / totalMass) * c.stiff;
      const wb = c.b.pinned ? 0 : (c.a.mass / totalMass) * c.stiff;
      if (wa === 0 && wb === 0) continue;
      c.a.x += dx * diff * wa;
      c.a.y += dy * diff * wa;
      c.b.x -= dx * diff * wb;
      c.b.y -= dy * diff * wb;
    }
  }
  physics.constraints = physics.constraints.filter((c) => !c.broken);
}

function collideParticles(physics) {
  const parts = physics.particles;
  for (let i = 0; i < parts.length; i++) {
    const a = parts[i];
    for (let j = i + 1; j < parts.length; j++) {
      const b = parts[j];
      if (a.pinned && b.pinned) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = a.radius + b.radius;
      const distSq = dx * dx + dy * dy;
      if (distSq >= minDist * minDist || distSq === 0) continue;
      const dist = Math.sqrt(distSq);
      const overlap = (minDist - dist) / dist;
      const totalMass = a.mass + b.mass;
      const wa = a.pinned ? 0 : b.mass / totalMass;
      const wb = b.pinned ? 0 : a.mass / totalMass;
      a.x -= dx * overlap * wa * 0.5;
      a.y -= dy * overlap * wa * 0.5;
      b.x += dx * overlap * wb * 0.5;
      b.y += dy * overlap * wb * 0.5;
    }
  }
}

function collideWorld(physics) {
  for (const p of physics.particles) {
    if (p.pinned) continue;
    // The gap is a real pit: no floor there until the pit's bottom.
    const inGap = p.x > CHALLENGES.gap.left && p.x < CHALLENGES.gap.right;
    const floor = inGap ? WORLD_HEIGHT - 10 : GROUND_Y;
    if (p.y + p.radius > floor) {
      p.y = floor - p.radius;
      p.py = p.y + (p.y - p.py) * -0.35;
      // Rolling friction: keep 99.9% of the horizontal velocity. (A plus
      // here would flip it: px must sit behind x by the kept velocity.)
      p.px = p.x - (p.x - p.px) * 0.999;
    }
    if (p.x - p.radius < 0) {
      p.x = p.radius;
      p.px = p.x + (p.x - p.px) * -0.4;
    }
    if (p.x + p.radius > WORLD_WIDTH) {
      p.x = WORLD_WIDTH - p.radius;
      p.px = p.x + (p.x - p.px) * -0.4;
    }
    if (p.y - p.radius < 0) {
      p.y = p.radius;
      p.py = p.y + (p.y - p.py) * -0.4;
    }
  }
}

export function stepPhysics(physics, dt = 1) {
  integrateParticles(physics, dt);
  solveConstraints(physics);
  collideParticles(physics);
  collideWorld(physics);
  if (physics.brokenThisStep > 0) physics.shake = Math.min(10, physics.shake + physics.brokenThisStep * 2);
  for (const d of physics.dust) {
    d.x += d.vx;
    d.y += d.vy;
    d.vy += 0.05;
    d.life -= 1;
  }
  physics.dust = physics.dust.filter((d) => d.life > 0);
  physics.shake *= 0.88;
}

export function applyExplosion(physics, x, y, radius, power) {
  for (const p of physics.particles) {
    if (p.pinned) continue;
    const dx = p.x - x;
    const dy = p.y - y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist > radius) continue;
    const force = (1 - dist / radius) * power;
    p.px -= (dx / dist) * force;
    p.py -= (dy / dist) * force;
  }
  physics.shake = 14;
  spawnDust(physics, x, y, 26, 7);
}

export function applyQuake(physics, power) {
  for (const p of physics.particles) {
    if (p.pinned) continue;
    p.px -= (Math.random() - 0.5) * power;
    p.py -= Math.random() * power * 0.6;
  }
  physics.shake = 12;
}
