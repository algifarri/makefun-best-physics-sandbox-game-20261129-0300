// TUMBLEWORKS — configuration for the physics sandbox.
// One clear job: every tunable number of the game lives here.

export const GAME_NAME = "TUMBLEWORKS";
export const GAME_TAGLINE = "Build it. Break it. Build it better.";

// World size in pixels. The canvas is scaled to fit the window.
export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 800;
export const GROUND_Y = 700;

// Simulation
export const SIM = {
  gravity: 0.42,
  airDrag: 0.999,
  constraintIterations: 10,
  breakStrain: 0.16,
  maxParticles: 600,
  maxConstraints: 900,
};

// Part costs in build budget points.
export const PART_COST = {
  beam: 2,
  plank: 3,
  wheel: 4,
  balloon: 3,
  bomb: 5,
  rope: 2,
  anchor: 1,
  ball: 2,
  crate: 3,
};

export const BUDGET_START = 60;

// Challenge targets.
export const CHALLENGES = {
  star: { x: 420, y: 200, radius: 34, label: "Reach the Star" },
  gap: { left: 700, right: 980, label: "Bridge the Gap" },
  target: { x: 1150, y: 660, radius: 46, label: "Launch the Cart" },
};

// Palette: warm workshop wood, steel and sky.
export const COLORS = {
  skyTop: "#2b4a6f",
  skyBottom: "#8fb6d9",
  ground: "#5b4632",
  groundTop: "#7a5c3e",
  wood: "#b07a3e",
  woodDark: "#8a5f2c",
  plank: "#c98f4e",
  steel: "#7d8a99",
  steelDark: "#55606d",
  wheel: "#3d4450",
  wheelHub: "#e8b23a",
  balloon: "#e4572e",
  balloonDark: "#b23a1d",
  bomb: "#22252b",
  rope: "#d9c08a",
  anchor: "#e8b23a",
  ball: "#4fa3e0",
  crate: "#a9713f",
  star: "#ffd94d",
  dust: "#cbb493",
};

export const TOOL_ORDER = ["beam", "plank", "wheel", "balloon", "bomb", "rope", "anchor", "ball", "crate", "eraser", "grab"];

export const TOOL_LABELS = {
  beam: "Beam",
  plank: "Plank",
  wheel: "Wheel",
  balloon: "Balloon",
  bomb: "Bomb",
  rope: "Rope",
  anchor: "Anchor",
  ball: "Ball",
  crate: "Crate",
  eraser: "Eraser",
  grab: "Grab",
};

export const TOOL_HINTS = {
  beam: "Drag between two points to build a wooden beam.",
  plank: "Drag to lay a wide wooden plank.",
  wheel: "Click to drop a rolling wheel.",
  balloon: "Click to release a lifting balloon.",
  bomb: "Click to place a bomb. Click it again to detonate.",
  rope: "Drag between two points to hang a rope.",
  anchor: "Click a part to pin it in place.",
  ball: "Click to drop a bouncy ball.",
  crate: "Click to drop a heavy crate.",
  eraser: "Click a part to remove it.",
  grab: "Drag parts around. Flick to throw.",
};
