/**
 * Phase 18: Win and Lose States — Victory, Blackout, and Game-Over Screens
 */

let endButtons = [];

/**
 * Evaluate global Win / Blackout / Game-Over states.
 */
function updateGameOverStates(gameState) {
  if (gameState.endState) return;

  const lvl1 = gameState.level1;
  const lvl2 = gameState.level2;

  if ((gameState.currentLevel || 1) === 1 && lvl1 && lvl1.completed) {
    gameState.endState = { type: "VICTORY", title: "LEVEL 1 VICTORY!", subtitle: "Grid stabilized and expanded." };
    gameState.isPaused = true;
  } else if ((gameState.currentLevel || 1) === 2 && lvl2 && lvl2.completed) {
    gameState.endState = { type: "VICTORY", title: "MISSION VICTORY!", subtitle: "Dual-Target Power Grid mastered!" };
    gameState.isPaused = true;
  } else if (gameState.consumption && gameState.consumption.blackoutSeconds >= 10) {
    gameState.endState = { type: "BLACKOUT", title: "CITY BLACKOUT!", subtitle: "Extended under-generation caused a total blackout." };
    gameState.isPaused = true;
  } else if (gameState.gridStability <= 0) {
    gameState.endState = { type: "GAME_OVER", title: "GAME OVER", subtitle: "Grid stability collapsed to 0%." };
    gameState.isPaused = true;
  } else if (gameState.cash < 0) {
    gameState.endState = { type: "GAME_OVER", title: "GAME OVER — BANKRUPT", subtitle: "Plant ran out of operating funds." };
    gameState.isPaused = true;
  } else if (typeof gameState.remainingTime === "number" && gameState.remainingTime <= 0) {
    gameState.endState = { type: "GAME_OVER", title: "GAME OVER — TIME UP", subtitle: "Shift timer expired before completing objectives." };
    gameState.isPaused = true;
  }
}

/**
 * Render Victory, Blackout, or Game-Over screen overlay.
 */
function drawEndScreen(ctx, w, h, gameState) {
  endButtons = [];
  const end = gameState.endState;
  if (!end) return;

  const accent =
    end.type === "VICTORY" ? "#3fb950" : end.type === "BLACKOUT" ? "#d29922" : "#f85149";

  ctx.save();
  ctx.fillStyle = "rgba(13, 17, 23, 0.88)";
  ctx.fillRect(0, 0, w, h);

  const boxW = 460;
  const boxH = 240;
  const boxX = (w - boxW) / 2;
  const boxY = (h - boxH) / 2;

  ctx.fillStyle = "#161b22";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(end.title, w / 2, boxY + 46);

  ctx.fillStyle = "#e6edf3";
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText(end.subtitle, w / 2, boxY + 86);

  const score = Math.floor(gameState.score || 0).toLocaleString();
  const consumed = gameState.consumption ? gameState.consumption.totalConsumedMWh.toFixed(1) : "0.0";
  ctx.fillStyle = "#8b949e";
  ctx.fillText(`SCORE: ${score}   |   CONSUMED: ${consumed} MWh`, w / 2, boxY + 124);

  // Action Buttons
  const btnW = 150;
  const btnH = 38;
  const btnY = boxY + 168;

  if (end.type === "VICTORY" && (gameState.currentLevel || 1) === 1 && typeof startLevel2 === "function") {
    const nextBtn = { action: "NEXT_LEVEL", x: w / 2 - btnW - 10, y: btnY, w: btnW, h: btnH };
    const retryBtn = { action: "RESTART", x: w / 2 + 10, y: btnY, w: btnW, h: btnH };
    endButtons.push(nextBtn, retryBtn);

    ctx.fillStyle = "#238636";
    ctx.fillRect(nextBtn.x, nextBtn.y, nextBtn.w, nextBtn.h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("NEXT: LEVEL 2", nextBtn.x + btnW / 2, btnY + btnH / 2);

    ctx.fillStyle = "#30363d";
    ctx.fillRect(retryBtn.x, retryBtn.y, retryBtn.w, retryBtn.h);
    ctx.fillStyle = "#e6edf3";
    ctx.fillText("PLAY AGAIN", retryBtn.x + btnW / 2, btnY + btnH / 2);
  } else {
    const retryBtn = { action: "RESTART", x: w / 2 - btnW / 2, y: btnY, w: btnW, h: btnH };
    endButtons.push(retryBtn);

    ctx.fillStyle = "#1f6feb";
    ctx.fillRect(retryBtn.x, retryBtn.y, retryBtn.w, retryBtn.h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("PLAY AGAIN", w / 2, btnY + btnH / 2);
  }

  ctx.restore();
}

/**
 * Handle clicks on Victory / Blackout / Game-Over buttons.
 */
function initEndScreenControls(canvas, gameState) {
  canvas.addEventListener("mousedown", (e) => {
    if (!endButtons.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const btn of endButtons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.action === "NEXT_LEVEL" && typeof startLevel2 === "function") {
          gameState.endState = null;
          startLevel2(gameState);
        } else {
          window.location.reload();
        }
        break;
      }
    }
  });
}
