// TUMBLEWORKS — part factories.
// One clear job: turn a click or a drag into particles and constraints.
// Every part is a group of particles joined by sticks, so it can bend, snap and tumble.

import { createParticle, createConstraint, addParticle, addConstraint, removeParticle } from "./physics.js";

let nextPartId = 1;

function makePart(physics, kind, particles, constraints, extra = {}) {
  const part = { id: nextPartId++, kind, particles, constraints, ...extra };
  for (const p of particles) {
    p.id = part.id;
    addParticle(physics, p);
  }
  for (const c of constraints) addConstraint(physics, c);
  return part;
}

export function buildBeam(physics, x1, y1, x2, y2) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 24) return null;
  const segments = Math.max(2, Math.min(6, Math.round(length / 46)));
  const particles = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    particles.push(createParticle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, { radius: 5, mass: 1, kind: "wood" }));
  }
  const constraints = [];
  for (let i = 0; i < segments; i++) constraints.push(createConstraint(particles[i], particles[i + 1], { kind: "beam", stiff: 0.9 }));
  for (let i = 0; i < segments - 1; i++) constraints.push(createConstraint(particles[i], particles[i + 2], { kind: "beam", stiff: 0.5 }));
  return makePart(physics, "beam", particles, constraints, { x1, y1, x2, y2 });
}

export function buildPlank(physics, x1, y1, x2, y2) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 30) return null;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(angle) * 9;
  const ny = Math.cos(angle) * 9;
  const segments = Math.max(2, Math.min(14, Math.round(length / 30)));
  const top = [];
  const bottom = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    top.push(createParticle(cx + nx, cy + ny, { radius: 6, mass: 1.2, kind: "plank" }));
    bottom.push(createParticle(cx - nx, cy - ny, { radius: 6, mass: 1.2, kind: "plank" }));
  }
  const particles = [...top, ...bottom];
  const constraints = [];
  for (let i = 0; i < segments; i++) {
    constraints.push(createConstraint(top[i], top[i + 1], { kind: "plank", stiff: 0.95 }));
    constraints.push(createConstraint(bottom[i], bottom[i + 1], { kind: "plank", stiff: 0.95 }));
    constraints.push(createConstraint(top[i], bottom[i], { kind: "plank", stiff: 0.95 }));
    constraints.push(createConstraint(top[i], bottom[i + 1], { kind: "plank", stiff: 0.6 }));
    constraints.push(createConstraint(bottom[i], top[i + 1], { kind: "plank", stiff: 0.6 }));
  }
  return makePart(physics, "plank", particles, constraints, { x1, y1, x2, y2 });
}

export function buildRope(physics, x1, y1, x2, y2) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 24) return null;
  const segments = Math.max(3, Math.min(10, Math.round(length / 26)));
  const particles = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    particles.push(createParticle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, { radius: 3, mass: 0.5, kind: "rope" }));
  }
  const constraints = [];
  for (let i = 0; i < segments; i++) {
    constraints.push(createConstraint(particles[i], particles[i + 1], { kind: "rope", stiff: 1, breakAt: 0.09 }));
  }
  return makePart(physics, "rope", particles, constraints, { x1, y1, x2, y2 });
}

export function buildWheel(physics, x, y) {
  const radius = 26;
  const hub = createParticle(x, y, { radius: 6, mass: 2, kind: "steel" });
  const rim = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    // Chunky rim particles: they ride on top of a road instead of wedging
    // between its particles.
    rim.push(createParticle(x + Math.cos(a) * radius, y + Math.sin(a) * radius, { radius: 9, mass: 1, kind: "wheel" }));
  }
  const constraints = [];
  for (let i = 0; i < count; i++) {
    constraints.push(createConstraint(hub, rim[i], { kind: "wheel", stiff: 1, breakAt: 0.3 }));
    constraints.push(createConstraint(rim[i], rim[(i + 1) % count], { kind: "wheel", stiff: 1, breakAt: 0.3 }));
    constraints.push(createConstraint(rim[i], rim[(i + 2) % count], { kind: "wheel", stiff: 0.7, breakAt: 0.3 }));
  }
  return makePart(physics, "wheel", [hub, ...rim], constraints, { x, y, radius });
}

export function buildBalloon(physics, x, y) {
  const knot = createParticle(x, y + 34, { radius: 4, mass: 0.6, kind: "rope" });
  const envelope = createParticle(x, y, { radius: 24, mass: 0.4, kind: "balloon" });
  envelope.py = y + 2.2;
  const constraints = [createConstraint(knot, envelope, { kind: "rope", stiff: 1, breakAt: 0.2 })];
  return makePart(physics, "balloon", [knot, envelope], constraints, { x, y });
}

export function buildBomb(physics, x, y) {
  const body = createParticle(x, y, { radius: 13, mass: 2.5, kind: "bomb" });
  const fuse = createParticle(x, y - 14, { radius: 3, mass: 0.4, kind: "bomb" });
  const constraints = [createConstraint(body, fuse, { kind: "bomb", stiff: 1, breakAt: 0.4 })];
  return makePart(physics, "bomb", [body, fuse], constraints, { x, y, armed: false, timer: 0 });
}

export function buildBall(physics, x, y) {
  const p = createParticle(x, y, { radius: 15, mass: 1.6, kind: "ball" });
  return makePart(physics, "ball", [p], [], { x, y });
}

export function buildCrate(physics, x, y) {
  const half = 18;
  const corners = [
    createParticle(x - half, y - half, { radius: 6, mass: 1.4, kind: "crate" }),
    createParticle(x + half, y - half, { radius: 6, mass: 1.4, kind: "crate" }),
    createParticle(x + half, y + half, { radius: 6, mass: 1.4, kind: "crate" }),
    createParticle(x - half, y + half, { radius: 6, mass: 1.4, kind: "crate" }),
  ];
  const constraints = [];
  for (let i = 0; i < 4; i++) {
    constraints.push(createConstraint(corners[i], corners[(i + 1) % 4], { kind: "crate", stiff: 1, breakAt: 0.3 }));
    constraints.push(createConstraint(corners[i], corners[(i + 2) % 4], { kind: "crate", stiff: 0.8, breakAt: 0.3 }));
  }
  return makePart(physics, "crate", corners, constraints, { x, y });
}

export function buildAnchor(physics, x, y, targetPart) {
  if (!targetPart) return null;
  let nearest = null;
  let best = Infinity;
  for (const p of targetPart.particles) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < best) {
      best = d;
      nearest = p;
    }
  }
  if (!nearest || best > 46) return null;
  nearest.pinned = true;
  nearest.px = nearest.x;
  nearest.py = nearest.y;
  targetPart.anchored = true;
  return { id: nextPartId++, kind: "anchor", particles: [nearest], constraints: [], x: nearest.x, y: nearest.y };
}

export function assemblePart(physics, kind, particles, constraints, extra = {}) {
  return makePart(physics, kind, particles, constraints, extra);
}

// Weld a structural part's ends to nearby parts, so beams stacked end to end
// hold together instead of falling through each other. Only beam, plank and
// rope parts weld, and only at their ends, so wheels and balls stay free.
export function weldEndpoints(physics, parts, part, maxDist = 16) {
  if (part.kind !== "beam" && part.kind !== "plank" && part.kind !== "rope") return;
  const ends = [];
  if (part.kind === "beam" || part.kind === "rope") {
    ends.push(part.particles[0], part.particles[part.particles.length - 1]);
  } else {
    const half = part.particles.length / 2;
    ends.push(part.particles[0], part.particles[half - 1], part.particles[half], part.particles[part.particles.length - 1]);
  }
  for (const end of ends) {
    if (!end) continue;
    for (const other of parts) {
      if (other === part) continue;
      for (const p of other.particles) {
        if (p.pinned) continue;
        const d = Math.hypot(p.x - end.x, p.y - end.y);
        if (d < maxDist) {
          addConstraint(physics, createConstraint(end, p, { kind: "beam", stiff: 0.9, breakAt: 0.2 }));
        }
      }
    }
  }
}

export function removePart(physics, part) {
  for (const p of [...part.particles]) removeParticle(physics, p);
  for (const c of part.constraints) {
    const index = physics.constraints.indexOf(c);
    if (index >= 0) physics.constraints.splice(index, 1);
  }
}

export function partCenter(part) {
  let x = 0;
  let y = 0;
  for (const p of part.particles) {
    x += p.x;
    y += p.y;
  }
  return { x: x / part.particles.length, y: y / part.particles.length };
}