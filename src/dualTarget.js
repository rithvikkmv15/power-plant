/**
 * Phase 13: Dual Target System — Two Simultaneous Electricity Demand Targets (Level 2)
 */

function ensureDualTargets(gameState) {
  if (!gameState.dualTargets) {
    gameState.dualTargets = {
      targetA: { name: "CITY GRID", demandMW: 110, suppliedMW: 110, status: "OK" },
      targetB: { name: "TRANSIT HUB", demandMW: 65, suppliedMW: 65, status: "OK" },
    };
  }
}

/**
 * Update both simultaneous demand targets when in Level 2+.
 */
function updateDualTargets(gameState, simDt) {
  if ((gameState.currentLevel || 1) < 2) return;
  ensureDualTargets(gameState);

  const dtState = gameState.dualTargets;
  const hour = gameState.timeOfDay / 60;
  const wave = 0.9 + 0.2 * Math.sin(((hour - 6) / 24) * Math.PI * 2);

  dtState.targetA.demandMW = Math.round(110 * wave);
  dtState.targetB.demandMW = Math.round(65 * (1.05 - 0.15 * Math.cos((hour / 24) * Math.PI * 2)));

  const totalSupply = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );
  const totalDemand = dtState.targetA.demandMW + dtState.targetB.demandMW;
  const ratio = totalDemand > 0 ? Math.min(1, totalSupply / totalDemand) : 1;

  dtState.targetA.suppliedMW = Math.round(dtState.targetA.demandMW * ratio);
  dtState.targetB.suppliedMW = Math.round(dtState.targetB.demandMW * ratio);

  dtState.targetA.status = ratio >= 0.95 ? "OK" : ratio >= 0.7 ? "BROWNOUT" : "BLACKOUT";
  dtState.targetB.status = ratio >= 0.95 ? "OK" : ratio >= 0.7 ? "BROWNOUT" : "BLACKOUT";
}

/**
 * Draw the two simultaneous demand target indicators in Level 2+.
 */
function drawDualTargets(ctx, w, hudH, mainH, halfW, gameState) {
  if ((gameState.currentLevel || 1) < 2) return;
  ensureDualTargets(gameState);

  const { targetA, targetB } = gameState.dualTargets;
  const rightW = w - halfW;
  const cardW = (rightW - 72) / 2;
  const cardH = 68;
  const y = hudH + 145;

  [targetA, targetB].forEach((t, idx) => {
    const x = halfW + 24 + idx * (cardW + 24);
    ctx.save();
    ctx.fillStyle = "#161b22";
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = t.status === "OK" ? "#238636" : "#da3633";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText(`TARGET ${idx === 0 ? "A" : "B"}: ${t.name}`, x + 12, y + 20);

    ctx.fillStyle = "#8b949e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(`${t.suppliedMW} / ${t.demandMW} MW [${t.status}]`, x + 12, y + 44);
    ctx.restore();
  });
}
