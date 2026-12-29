/**
 * Power Plant Simulation — Phase 4: JavaScript Game Engine & Main Loop
 */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Core Simulation State
const gameState = {
  cash: 12450,
  netIncome: 0,
  gridFrequency: 60.0,
  day: 1,
  timeOfDay: 8 * 60, // Minutes since midnight (starts at 08:00)
  speedMultiplier: 1,
  isPaused: false,

  coolingEfficiency: 0.85,

  battery: {
    capacityMWh: 100,
    chargeMWh: 78,
    status: "IDLE", // CHARGING | DISCHARGING | IDLE
  },

  generators: [
    { id: 1, type: "COAL", active: true, outputMW: 80, maxMW: 100, temp: 62, fuel: 85, throttle: 0.8 },
    { id: 2, type: "GAS", active: true, outputMW: 65, maxMW: 80, temp: 48, fuel: 70, throttle: 0.81 },
    { id: 3, type: "EMPTY", active: false, outputMW: 0, maxMW: 0, temp: 0, fuel: 0, throttle: 0 },
  ],

  districts: [
    { name: "RESIDENTIAL", demandMW: 45, status: "OK" },
    { name: "INDUSTRIAL", demandMW: 60, status: "OK" },
    { name: "COMMERCIAL", demandMW: 35, status: "OK" },
  ],

  alerts: ["System initialized. Grid stable."],
};

let lastTimestamp = 0;
let layout = { w: 1280, h: 720, hudH: 72, barH: 86, mainH: 562, halfW: 640 };

/**
 * Resize canvas and cache layout dimensions for optimal per-frame rendering.
 */
function resizeCanvas() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;
  const hudH = Math.round(h * 0.1);
  const barH = Math.round(h * 0.12);
  layout = {
    w,
    h,
    hudH,
    barH,
    mainH: h - hudH - barH,
    halfW: Math.round(w * 0.5),
  };
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

/**
 * Update simulation state based on elapsed time (dt in seconds).
 */
function update(dt) {
  if (gameState.isPaused) return;

  const simDt = dt * gameState.speedMultiplier;

  // Advance in-game clock (1 real second = 10 in-game minutes at 1x)
  gameState.timeOfDay += simDt * 10;
  if (gameState.timeOfDay >= 24 * 60) {
    gameState.timeOfDay -= 24 * 60;
    gameState.day += 1;
  }

  // Phase 7: Power Generation System tick
  if (typeof updatePowerGeneration === "function") {
    updatePowerGeneration(gameState, simDt);
  }

  // Phase 8: Power Demand & Consumption Tracking tick
  if (typeof updateDemandTracking === "function") {
    updateDemandTracking(gameState, simDt);
  }

  // Phase 9: Generation & Demand Balancing tick
  if (typeof updateGridBalance === "function") {
    updateGridBalance(gameState, simDt);
  }

  // Phase 11: Level 1 Two-Step Progression tick
  if (typeof updateLevel1 === "function") {
    updateLevel1(gameState, simDt);
  }

  // Phase 13: Dual Target System tick (Level 2+)
  if (typeof updateDualTargets === "function") {
    updateDualTargets(gameState, simDt);
  }

  // Phase 14: Dynamic Hazard System tick
  if (typeof updateHazards === "function") {
    updateHazards(gameState, simDt, canvas.width, canvas.height, Math.round(canvas.height * 0.1), Math.round(canvas.width * 0.5));
  }

  // Phase 15: Level 2 Progression tick
  if (typeof updateLevel2 === "function") {
    updateLevel2(gameState, simDt);
  }

  // Phase 16: Sprite Collision System tick
  if (typeof updateSpriteCollisions === "function") {
    const hudH = Math.round(canvas.height * 0.1);
    const barH = Math.round(canvas.height * 0.12);
    const mainH = canvas.height - hudH - barH;
    const halfW = Math.round(canvas.width * 0.5);
    updateSpriteCollisions(gameState, simDt, canvas.width, canvas.height, hudH, mainH, halfW);
  }

  // Phase 17: Score & Timer HUD tick
  if (typeof updateHudState === "function") {
    updateHudState(gameState, simDt);
  }

  // Phase 18: Win / Blackout / Game-Over state evaluation
  if (typeof updateGameOverStates === "function") {
    updateGameOverStates(gameState);
  }

  // Calculate total output & demand
  const totalOutput = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );
  const totalDemand = gameState.districts.reduce((sum, d) => sum + d.demandMW, 0);

  // Simple economy tick ($0.60 per MW delivered per second)
  const deliveredMW = Math.min(totalOutput, totalDemand);
  gameState.netIncome = Math.round(deliveredMW * 0.6);
  gameState.cash += gameState.netIncome * simDt;

  // Adjust grid frequency slightly based on supply/demand balance
  const balance = totalOutput - totalDemand;
  gameState.gridFrequency = Math.max(
    55.0,
    Math.min(65.0, 60.0 + balance * 0.02)
  );
}

/**
 * Format minutes since midnight as HH:MM.
 */
function formatTime(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60) % 24;
  const mins = Math.floor(totalMinutes % 60);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Render the single-screen 2D layout.
 */
function render() {
  const w = canvas.width;
  const h = canvas.height;

  // Clear background
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, w, h);

  const hudH = Math.round(h * 0.1);
  const barH = Math.round(h * 0.12);
  const mainH = h - hudH - barH;
  const halfW = Math.round(w * 0.5);

  // 1. Top HUD Bar (Phase 17)
  if (typeof drawHud === "function") {
    drawHud(ctx, w, hudH, gameState);
  }

  // 2. Left Zone: Power Plant & Generators
  ctx.fillStyle = "#12171e";
  ctx.fillRect(0, hudH, halfW, mainH);
  ctx.strokeStyle = "#30363d";
  ctx.strokeRect(0, hudH, halfW, mainH);

  ctx.fillStyle = "#8b949e";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText("POWER PLANT ZONE", 24, hudH + 24);

  // 3. Right Zone: Power Grid & City
  ctx.fillStyle = "#0f141a";
  ctx.fillRect(halfW, hudH, w - halfW, mainH);
  ctx.strokeStyle = "#30363d";
  ctx.strokeRect(halfW, hudH, w - halfW, mainH);

  // Draw Phase 5 Background (Power Plant Environment & Electrical Grid)
  if (typeof drawBackground === "function") {
    drawBackground(ctx, w, h, hudH, barH, mainH, halfW, gameState);
  }

  // Draw Phase 6 Generator Sprites & Interactive Controls
  if (typeof drawGenerators === "function") {
    drawGenerators(ctx, halfW, hudH, mainH, gameState);
  }

  // Draw Phase 8 Demand & Consumption Tracker
  if (typeof drawDemandTracker === "function") {
    drawDemandTracker(ctx, w, h, hudH, barH, mainH, halfW, gameState);
  }

  // Draw Phase 10 Level 1 Static Obstacles
  if (typeof drawObstacles === "function") {
    drawObstacles(ctx, w, h);
  }

  // Draw Phase 11 Level 1 Two-Step Objective Banner
  if (typeof drawLevel1Banner === "function") {
    drawLevel1Banner(ctx, w, hudH, gameState);
  }

  // Draw Phase 13 Dual Targets (Level 2+)
  if (typeof drawDualTargets === "function") {
    drawDualTargets(ctx, w, hudH, mainH, halfW, gameState);
  }

  // Draw Phase 14 Dynamic Hazards
  if (typeof drawHazards === "function") {
    drawHazards(ctx, gameState);
  }

  // Draw Phase 15 Level 2 Objective Banner
  if (typeof drawLevel2Banner === "function") {
    drawLevel2Banner(ctx, w, hudH, gameState);
  }

  // Draw Phase 12 Level 1 Completion / Failure Overlay
  if (typeof drawLevel1Overlay === "function" && !gameState.endState) {
    drawLevel1Overlay(ctx, w, h, gameState);
  }

  // Draw Phase 18 Victory / Blackout / Game-Over Screen
  if (typeof drawEndScreen === "function") {
    drawEndScreen(ctx, w, h, gameState);
  }

  ctx.fillStyle = "#8b949e";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText("POWER GRID ZONE", halfW + 24, hudH + 24);

  // 4. Bottom Control & Alert Bar
  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, h - barH, w, barH);
  ctx.strokeStyle = "#30363d";
  ctx.strokeRect(0, h - barH, w, barH);

  ctx.fillStyle = "#58a6ff";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText(`ALERT: ${gameState.alerts[0]}`, 24, h - barH / 2);

  // Draw Phase 9 Grid Balance & Stability Gauge
  if (typeof drawBalanceGauge === "function") {
    drawBalanceGauge(ctx, w, h, hudH, barH, mainH, halfW, gameState);
  }

  // Draw Phase 19 Restart Button in Bottom Control Bar
  const rstW = 96;
  const rstH = 30;
  const rstX = w - 24 - 180 - 20 - rstW;
  const rstY = h - barH / 2 - rstH / 2;
  ctx.fillStyle = "#30363d";
  ctx.fillRect(rstX, rstY, rstW, rstH);
  ctx.strokeStyle = "#8b949e";
  ctx.strokeRect(rstX, rstY, rstW, rstH);
  ctx.fillStyle = "#e6edf3";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RESTART", rstX + rstW / 2, rstY + rstH / 2);
  ctx.textAlign = "left";
}

/**
 * Main game loop powered by requestAnimationFrame.
 */
function gameLoop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
  lastTimestamp = timestamp;

  update(dt);
  render();

  if (typeof initGeneratorControls === "function") {
  initGeneratorControls(canvas, gameState);
}
if (typeof initLevel1OverlayControls === "function") {
  initLevel1OverlayControls(canvas);
}
if (typeof initEndScreenControls === "function") {
  initEndScreenControls(canvas, gameState);
}

// Phase 19: Bottom Bar Restart Button click handler
canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const barH = Math.round(canvas.height * 0.12);
  const rstW = 96;
  const rstH = 30;
  const rstX = canvas.width - 24 - 180 - 20 - rstW;
  const rstY = canvas.height - barH / 2 - rstH / 2;
  if (x >= rstX && x <= rstX + rstW && y >= rstY && y <= rstY + rstH) {
    window.location.reload();
  }
});

requestAnimationFrame(gameLoop);
}

if (typeof initGeneratorControls === "function") {
  initGeneratorControls(canvas, gameState);
}
if (typeof initLevel1OverlayControls === "function") {
  initLevel1OverlayControls(canvas);
}
if (typeof initEndScreenControls === "function") {
  initEndScreenControls(canvas, gameState);
}

// Phase 19: Bottom Bar Restart Button click handler
canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const barH = Math.round(canvas.height * 0.12);
  const rstW = 96;
  const rstH = 30;
  const rstX = canvas.width - 24 - 180 - 20 - rstW;
  const rstY = canvas.height - barH / 2 - rstH / 2;
  if (x >= rstX && x <= rstX + rstW && y >= rstY && y <= rstY + rstH) {
    window.location.reload();
  }
});

requestAnimationFrame(gameLoop);
