/**
 * Phase 9: Generation & Demand Balancing — Grid Stability & Frequency Control
 */

function ensureBalanceState(gameState) {
  if (typeof gameState.gridStability !== "number") {
    gameState.gridStability = 100;
  }
}

/**
 * Connect generation and demand to maintain grid frequency and stability.
 */
function updateGridBalance(gameState, simDt) {
  ensureBalanceState(gameState);

  const totalGen = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );
  const totalDemand = gameState.districts.reduce((sum, d) => sum + d.demandMW, 0);

  // Include battery discharge/charge buffer in effective balance
  const bat = gameState.battery;
  let effectiveSupply = totalGen;
  if (bat.status === "DISCHARGING") {
    effectiveSupply += Math.min(totalDemand - totalGen, 30);
  } else if (bat.status === "CHARGING") {
    effectiveSupply -= Math.min(totalGen - totalDemand, 20);
  }

  const diff = effectiveSupply - totalDemand;

  // Smoothly move grid frequency toward target (60.0 Hz nominal)
  const targetFreq = Math.max(55.0, Math.min(65.0, 60.0 + diff * 0.03));
  gameState.gridFrequency += (targetFreq - gameState.gridFrequency) * Math.min(1, simDt * 2.5);

  // Update Grid Stability (0 - 100%)
  const freqDeviation = Math.abs(gameState.gridFrequency - 60.0);
  if (freqDeviation > 1.0) {
    gameState.gridStability = Math.max(0, gameState.gridStability - freqDeviation * 3.5 * simDt);
  } else {
    gameState.gridStability = Math.min(100, gameState.gridStability + 2.5 * simDt);
  }
}

/**
 * Draw a visual Grid Stability & Balance indicator in the Bottom Control Bar (right side).
 */
function drawBalanceGauge(ctx, w, h, hudH, barH, mainH, halfW, gameState) {
  ensureBalanceState(gameState);
  const stab = Math.round(gameState.gridStability);
  const color = stab >= 80 ? "#3fb950" : stab >= 50 ? "#d29922" : "#f85149";
  const label = stab >= 80 ? "STABLE" : stab >= 50 ? "STRAINED" : "CRITICAL";

  const gaugeW = 180;
  const gaugeX = w - gaugeW - 24;
  const gaugeY = h - barH / 2 - 6;

  ctx.save();
  ctx.fillStyle = "#8b949e";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(`GRID: ${label} (${stab}%)`, gaugeX, gaugeY - 12);

  ctx.fillStyle = "#21262d";
  ctx.fillRect(gaugeX, gaugeY, gaugeW, 10);
  ctx.fillStyle = color;
  ctx.fillRect(gaugeX, gaugeY, (stab / 100) * gaugeW, 10);
  ctx.restore();
}
