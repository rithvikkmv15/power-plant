/**
 * Phase 11: Level 1 Implementation — Two-Step Gameplay Layout
 */

function ensureLevel1State(gameState) {
  if (!gameState.level1) {
    gameState.level1 = {
      step: 1, // 1: Stabilize Base Grid | 2: Expand & Survive Peak | 3: Complete
      holdTimer: 0,
      completed: false,
      failed: false,
      failReason: "",
    };
  }
}

/**
 * Update Level 1 two-step progression and success/failure conditions.
 */
function updateLevel1(gameState, simDt) {
  ensureLevel1State(gameState);
  const lvl = gameState.level1;
  if (lvl.completed || lvl.failed) return;

  // Failure conditions based on power balance & economy
  if (gameState.gridStability <= 0) {
    lvl.failed = true;
    lvl.failReason = "Grid stability collapsed due to prolonged power imbalance.";
    gameState.isPaused = true;
    return;
  }
  if (gameState.consumption && gameState.consumption.blackoutSeconds >= 10) {
    lvl.failed = true;
    lvl.failReason = "Extended city blackout (>10s) caused grid failure.";
    gameState.isPaused = true;
    return;
  }
  if (gameState.cash < 0) {
    lvl.failed = true;
    lvl.failReason = "Plant went bankrupt.";
    gameState.isPaused = true;
    return;
  }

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
        gameState.isPaused = true;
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

let restartBtnRect = null;

/**
 * Draw Victory / Failure modal overlay when Level 1 ends.
 */
function drawLevel1Overlay(ctx, w, h, gameState) {
  ensureLevel1State(gameState);
  const lvl = gameState.level1;
  if (!lvl.completed && !lvl.failed) {
    restartBtnRect = null;
    return;
  }

  ctx.save();
  ctx.fillStyle = "rgba(13, 17, 23, 0.82)";
  ctx.fillRect(0, 0, w, h);

  const boxW = 420;
  const boxH = 220;
  const boxX = (w - boxW) / 2;
  const boxY = (h - boxH) / 2;

  ctx.fillStyle = "#161b22";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = lvl.completed ? "#3fb950" : "#f85149";
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = "center";
  ctx.fillStyle = lvl.completed ? "#3fb950" : "#f85149";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(
    lvl.completed ? "LEVEL 1 COMPLETE!" : "GRID COLLAPSE — FAILED",
    w / 2,
    boxY + 44
  );

  ctx.fillStyle = "#e6edf3";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText(
    lvl.completed
      ? "Power balance maintained and grid expanded."
      : lvl.failReason,
    w / 2,
    boxY + 86
  );

  const consumed = gameState.consumption ? gameState.consumption.totalConsumedMWh.toFixed(1) : "0.0";
  ctx.fillStyle = "#8b949e";
  ctx.fillText(
    `Cash: $${Math.floor(gameState.cash).toLocaleString()}   |   Consumed: ${consumed} MWh`,
    w / 2,
    boxY + 120
  );

  // Restart Button
  const btnW = 160;
  const btnH = 38;
  const btnX = (w - btnW) / 2;
  const btnY = boxY + 154;
  restartBtnRect = { x: btnX, y: btnY, w: btnW, h: btnH };

  ctx.fillStyle = "#1f6feb";
  ctx.fillRect(btnX, btnY, btnW, btnH);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("PLAY AGAIN", w / 2, btnY + btnH / 2);
  ctx.restore();
}

/**
 * Handle clicking the Play Again button on the Level 1 overlay.
 */
function initLevel1OverlayControls(canvas) {
  canvas.addEventListener("mousedown", (e) => {
    if (!restartBtnRect) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (
      x >= restartBtnRect.x &&
      x <= restartBtnRect.x + restartBtnRect.w &&
      y >= restartBtnRect.y &&
      y <= restartBtnRect.y + restartBtnRect.h
    ) {
      window.location.reload();
    }
  });
}
