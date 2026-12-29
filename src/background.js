/**
 * Phase 5: Background Design — Power Plant Environment & Electrical Grid
 */

let pulseOffset = 0;

/**
 * Draw a subtle blueprint/industrial grid inside a rectangular region.
 */
function drawBlueprintGrid(ctx, x, y, w, h, step = 32) {
  ctx.save();
  ctx.strokeStyle = "rgba(48, 54, 61, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = x + step; gx < x + w; gx += step) {
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
  }
  for (let gy = y + step; gy < y + h; gy += step) {
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw an animated power transmission line between two points.
 */
function drawPowerLine(ctx, x1, y1, x2, y2, active = true) {
  ctx.save();
  // Base cable
  ctx.strokeStyle = active ? "#1f6feb" : "#30363d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Animated energy pulse
  if (active) {
    ctx.strokeStyle = "#58a6ff";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 14]);
    ctx.lineDashOffset = -pulseOffset;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Render the Power Plant environment (left) and Electrical Grid (right).
 */
function drawBackground(ctx, w, h, hudH, barH, mainH, halfW, gameState) {
  pulseOffset = (pulseOffset + (gameState.isPaused ? 0 : 0.8 * gameState.speedMultiplier)) % 24;

  // --- LEFT ZONE: POWER PLANT ENVIRONMENT ---
  drawBlueprintGrid(ctx, 0, hudH, halfW, mainH, 36);

  // Generator Pad Slots (2x2)
  const padMargin = 24;
  const padGap = 18;
  const padW = (halfW - padMargin * 2 - padGap) / 2;
  const padH = Math.min(150, (mainH - 130) / 2);
  const startY = hudH + 46;

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const px = padMargin + col * (padW + padGap);
    const py = startY + row * (padH + padGap);

    ctx.fillStyle = "#161b22";
    ctx.fillRect(px, py, padW, padH);
    ctx.strokeStyle = "#30363d";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, py, padW, padH);

    // Subtle corner brackets
    ctx.fillStyle = "#21262d";
    ctx.fillRect(px + 6, py + 6, 8, 8);
    ctx.fillRect(px + padW - 14, py + 6, 8, 8);
  }

  // Cooling Tower Bay (bottom-left of Power Plant Zone)
  const coolY = hudH + mainH - 54;
  ctx.fillStyle = "#161b22";
  ctx.fillRect(padMargin, coolY, halfW - padMargin * 2, 38);
  ctx.strokeStyle = "#1f6feb";
  ctx.strokeRect(padMargin, coolY, halfW - padMargin * 2, 38);

  ctx.fillStyle = "#79c0ff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `COOLING TOWERS: ${Math.round(gameState.coolingEfficiency * 100)}% EFFICIENCY`,
    padMargin + 14,
    coolY + 19
  );

  // --- RIGHT ZONE: ELECTRICAL GRID & CITY ---
  drawBlueprintGrid(ctx, halfW, hudH, w - halfW, mainH, 36);

  const rightW = w - halfW;
  const subX = halfW + rightW * 0.5;
  const subY = hudH + 95;
  const subW = 190;
  const subH = 64;

  // District Node Positions
  const distY = hudH + mainH - 135;
  const distW = Math.min(140, (rightW - 80) / 3);
  const distH = 95;
  const distSpacing = (rightW - distW * 3) / 4;

  const distCenters = [];
  for (let i = 0; i < 3; i++) {
    const dx = halfW + distSpacing + i * (distW + distSpacing);
    distCenters.push({ x: dx + distW / 2, y: distY, boxX: dx });
  }

  // Power line from Plant Zone -> Main Substation
  drawPowerLine(ctx, halfW, subY, subX - subW / 2, subY, true);

  // Power lines from Main Substation -> City Districts
  distCenters.forEach((dc) => {
    drawPowerLine(ctx, subX, subY + subH / 2, dc.x, dc.y, true);
  });

  // Main Substation Box
  ctx.fillStyle = "#161b22";
  ctx.fillRect(subX - subW / 2, subY - subH / 2, subW, subH);
  ctx.strokeStyle = "#388bfd";
  ctx.lineWidth = 2;
  ctx.strokeRect(subX - subW / 2, subY - subH / 2, subW, subH);

  ctx.fillStyle = "#e6edf3";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MAIN SUBSTATION", subX, subY - 8);
  ctx.fillStyle = "#3fb950";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("BUSBAR: 60.0 Hz", subX, subY + 12);

  // City District Nodes
  gameState.districts.forEach((dist, i) => {
    const dc = distCenters[i];
    ctx.fillStyle = "#161b22";
    ctx.fillRect(dc.boxX, dc.y, distW, distH);
    ctx.strokeStyle = dist.status === "OK" ? "#238636" : "#da3633";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dc.boxX, dc.y, distW, distH);

    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText(dist.name, dc.x, dc.y + 22);

    ctx.fillStyle = "#8b949e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(`${dist.demandMW} MW`, dc.x, dc.y + 48);

    ctx.fillStyle = dist.status === "OK" ? "#3fb950" : "#f85149";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(`[${dist.status}]`, dc.x, dc.y + 72);
  });

  ctx.textAlign = "left";
}
