/**
 * Phase 15: Level 2 Implementation — Challenging Dual-Target Generation & Demand
 */

function ensureLevel2State(gameState) {
  if (!gameState.level2) {
    gameState.level2 = {
      holdTimer: 0,
      completed: false,
      failed: false,
    };
  }
}

/**
 * Transition from Level 1 to Level 2.
 */
function startLevel2(gameState) {
  gameState.currentLevel = 2;
  gameState.isPaused = false;
  gameState.gridStability = 100;
  gameState.cash += 1500;
  gameState.alerts[0] = "LEVEL 2 STARTED: Power both City Grid & Transit Hub!";
  ensureLevel2State(gameState);
}

/**
 * Update Level 2 progression (both dual targets OK & stability >= 85% for 10s).
 */
function updateLevel2(gameState, simDt) {
  if ((gameState.currentLevel || 1) !== 2) return;
  ensureLevel2State(gameState);
  const lvl2 = gameState.level2;
  if (lvl2.completed || lvl2.failed) return;

  if (gameState.gridStability <= 0 || gameState.cash < 0) {
    lvl2.failed = true;
    gameState.isPaused = true;
    gameState.alerts[0] = "LEVEL 2 FAILED: Grid collapsed under dual-target load.";
    return;
  }

  const dtState = gameState.dualTargets;
  const bothOk =
    dtState &&
    dtState.targetA.status === "OK" &&
    dtState.targetB.status === "OK";

  if (bothOk && gameState.gridStability >= 85) {
    lvl2.holdTimer += simDt;
    if (lvl2.holdTimer >= 10) {
      lvl2.completed = true;
      gameState.isPaused = true;
      gameState.alerts[0] = "LEVEL 2 COMPLETE! You mastered the Dual-Target Grid!";
    }
  } else {
    lvl2.holdTimer = Math.max(0, lvl2.holdTimer - simDt * 0.5);
  }
}

/**
 * Draw Level 2 objective banner when in Level 2.
 */
function drawLevel2Banner(ctx, w, hudH, gameState) {
  if ((gameState.currentLevel || 1) !== 2) return;
  ensureLevel2State(gameState);
  const lvl2 = gameState.level2;

  const text = lvl2.completed
    ? "LVL 2 COMPLETE! Dual-Target Grid Mastered."
    : lvl2.failed
    ? "LVL 2 FAILED! Reload to retry."
    : `LVL 2 [DUAL TARGET]: Hold Both OK >=85% (${lvl2.holdTimer.toFixed(1)}/10.0s)`;

  ctx.save();
  ctx.fillStyle = lvl2.completed ? "#3fb950" : lvl2.failed ? "#f85149" : "#d29922";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w - 24, hudH + 24);
  ctx.restore();
}
