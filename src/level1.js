/**
 * Phase 11: Level 1 Implementation — Two-Step Gameplay Layout
 */

function ensureLevel1State(gameState) {
  if (!gameState.level1) {
    gameState.level1 = {
      step: 1, // 1: Stabilize Base Grid | 2: Expand & Survive Peak | 3: Complete
      holdTimer: 0,
      completed: false,
    };
  }
}

/**
 * Update Level 1 two-step progression.
 */
function updateLevel1(gameState, simDt) {
  ensureLevel1State(gameState);
  const lvl = gameState.level1;
  if (lvl.completed) return;

  const allOk = gameState.districts.every((d) => d.status === "OK");

  if (lvl.step === 1) {
    // Step 1: Keep grid stable (>= 85%) and all districts OK for 5 seconds
    if (gameState.gridStability >= 85 && allOk) {
      lvl.holdTimer += simDt;
      if (lvl.holdTimer >= 5) {
        lvl.step = 2;
        lvl.holdTimer = 0;
        gameState.alerts[0] = "LEVEL 1 - STEP 2: Build a 3rd generator & hold stability!";
      }
    } else {
      lvl.holdTimer = Math.max(0, lvl.holdTimer - simDt * 0.5);
    }
  } else if (lvl.step === 2) {
    // Step 2: Have at least 3 active generators and hold >= 85% stability for 5 seconds
    const activeCount = gameState.generators.filter((g) => g && g.active).length;
    if (activeCount >= 3 && gameState.gridStability >= 85 && allOk) {
      lvl.holdTimer += simDt;
      if (lvl.holdTimer >= 5) {
        lvl.step = 3;
        lvl.completed = true;
        gameState.alerts[0] = "LEVEL 1 COMPLETE! Grid stabilized & expanded.";
      }
    }
  }
}

/**
 * Draw the Level 1 two-step objective banner.
 */
function drawLevel1Banner(ctx, w, hudH, gameState) {
  ensureLevel1State(gameState);
  const lvl = gameState.level1;

  const text =
    lvl.step === 1
      ? `LVL 1 [STEP 1/2]: Stabilize Grid >=85% (${lvl.holdTimer.toFixed(1)}/5.0s)`
      : lvl.step === 2
      ? `LVL 1 [STEP 2/2]: Build 3rd Gen & Hold (${lvl.holdTimer.toFixed(1)}/5.0s)`
      : "LVL 1 COMPLETE! All systems nominal.";

  ctx.save();
  ctx.fillStyle = lvl.completed ? "#3fb950" : "#58a6ff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w - 24, hudH + 24);
  ctx.restore();
}
