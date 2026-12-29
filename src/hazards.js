/**
 * Phase 14: Dynamic Hazard System — Moving Hazards & Dynamic Obstacles
 */

function ensureHazards(gameState, w, h, hudH, halfW) {
  if (!gameState.hazards) {
    gameState.hazards = [
      {
        id: "haz-1",
        label: "ARC SURGE",
        x: halfW + 80,
        y: hudH + 180,
        vx: 75,
        vy: 45,
        r: 14,
        minX: halfW + 20,
        maxX: w - 20,
        minY: hudH + 40,
        maxY: h - 100,
      },
      {
        id: "haz-2",
        label: "STEAM VENT",
        x: 120,
        y: hudH + 140,
        vx: -55,
        vy: 60,
        r: 12,
        minX: 20,
        maxX: halfW - 20,
        minY: hudH + 40,
        maxY: h - 100,
      },
    ];
  }
}

/**
 * Move hazards and apply dynamic zone effects.
 */
function updateHazards(gameState, simDt, w, h, hudH, halfW) {
  ensureHazards(gameState, w, h, hudH, halfW);

  for (const haz of gameState.hazards) {
    haz.x += haz.vx * simDt;
    haz.y += haz.vy * simDt;

    if (haz.x - haz.r < haz.minX || haz.x + haz.r > haz.maxX) {
      haz.vx *= -1;
      haz.x = Math.max(haz.minX + haz.r, Math.min(haz.maxX - haz.r, haz.x));
    }
    if (haz.y - haz.r < haz.minY || haz.y + haz.r > haz.maxY) {
      haz.vy *= -1;
      haz.y = Math.max(haz.minY + haz.r, Math.min(haz.maxY - haz.r, haz.y));
    }
  }
}

/**
 * Render moving hazards with pulsing warning rings.
 */
function drawHazards(ctx, gameState) {
  if (!gameState.hazards) return;

  ctx.save();
  for (const haz of gameState.hazards) {
    // Outer warning ring
    ctx.beginPath();
    ctx.arc(haz.x, haz.y, haz.r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(248, 81, 73, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Core hazard
    ctx.beginPath();
    ctx.arc(haz.x, haz.y, haz.r, 0, Math.PI * 2);
    ctx.fillStyle = haz.label === "ARC SURGE" ? "#f85149" : "#d29922";
    ctx.fill();

    // Label
    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(haz.label, haz.x, haz.y - haz.r - 6);
  }
  ctx.restore();
}
