/**
 * Phase 17: Score & Timer HUD — Score, Remaining Time, Generation, Demand & Stability
 */

function ensureHudState(gameState) {
  if (typeof gameState.score !== "number") gameState.score = 0;
  if (typeof gameState.remainingTime !== "number") gameState.remainingTime = 180; // 3:00 shift
}

/**
 * Update player score and remaining shift timer.
 */
function updateHudState(gameState, simDt) {
  ensureHudState(gameState);

  const totalGen = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );
  const totalDemand = gameState.districts.reduce((sum, d) => sum + d.demandMW, 0);
  const delivered = Math.min(totalGen, totalDemand);
  const stabilityFactor = (gameState.gridStability ?? 100) / 100;

  gameState.score += delivered * stabilityFactor * simDt;
  gameState.remainingTime = Math.max(0, gameState.remainingTime - simDt);
}

/**
 * Render the Top HUD Bar with Score, Remaining Time, Generation, Demand & Stability.
 */
function drawHud(ctx, w, hudH, gameState) {
  ensureHudState(gameState);

  ctx.save();
  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, 0, w, hudH);
  ctx.strokeStyle = "#30363d";
  ctx.strokeRect(0, 0, w, hudH);

  const totalGen = Math.round(
    gameState.generators.reduce((sum, g) => sum + (g.active ? g.outputMW : 0), 0)
  );
  const totalDemand = gameState.districts.reduce((sum, d) => sum + d.demandMW, 0);
  const stability = Math.round(gameState.gridStability ?? 100);

  const mins = Math.floor(gameState.remainingTime / 60);
  const secs = Math.floor(gameState.remainingTime % 60);
  const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const y = hudH / 2;
  ctx.textBaseline = "middle";
  ctx.font = "bold 14px system-ui, sans-serif";

  // 1. Score & Cash
  ctx.fillStyle = "#e6edf3";
  ctx.fillText(`SCORE: ${Math.floor(gameState.score).toLocaleString()}`, 20, y - 10);
  ctx.fillStyle = "#3fb950";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(`CASH: $${Math.floor(gameState.cash).toLocaleString()} (+$${gameState.netIncome}/s)`, 20, y + 12);

  // 2. Generation vs Demand
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillStyle = totalGen >= totalDemand ? "#3fb950" : "#f85149";
  ctx.fillText(`GEN: ${totalGen} MW  |  DEM: ${totalDemand} MW`, w * 0.28, y);

  // 3. Power Stability & Frequency
  ctx.fillStyle = stability >= 80 ? "#3fb950" : stability >= 50 ? "#d29922" : "#f85149";
  ctx.fillText(`STABILITY: ${stability}% (${gameState.gridFrequency.toFixed(1)} Hz)`, w * 0.56, y);

  // 4. Remaining Time
  ctx.textAlign = "right";
  ctx.fillStyle = gameState.remainingTime <= 30 ? "#f85149" : "#58a6ff";
  ctx.fillText(`TIME LEFT: ${timeStr}  [${gameState.speedMultiplier}x]`, w - 20, y);

  ctx.restore();
}
