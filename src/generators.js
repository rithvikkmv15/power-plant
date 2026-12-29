/**
 * Phase 6: Player & Generator Design — Generator Sprites & Interactive Power Controls
 */

const interactiveRegions = [];

/**
 * Compute the 2x2 pad rectangles matching background.js.
 */
function getPadRects(halfW, hudH, mainH) {
  const padMargin = 24;
  const padGap = 18;
  const padW = (halfW - padMargin * 2 - padGap) / 2;
  const padH = Math.min(150, (mainH - 130) / 2);
  const startY = hudH + 46;

  const rects = [];
  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    rects.push({
      x: padMargin + col * (padW + padGap),
      y: startY + row * (padH + padGap),
      w: padW,
      h: padH,
    });
  }
  return rects;
}

/**
 * Draw a 2D generator sprite icon based on generator type.
 */
function drawGeneratorSprite(ctx, type, x, y, active) {
  ctx.save();
  ctx.fillStyle = active ? "#238636" : "#30363d";
  ctx.strokeStyle = active ? "#3fb950" : "#8b949e";
  ctx.lineWidth = 1.5;

  if (type === "COAL") {
    // Boiler + smokestack
    ctx.fillRect(x, y + 8, 22, 16);
    ctx.strokeRect(x, y + 8, 22, 16);
    ctx.fillRect(x + 14, y, 6, 10);
  } else if (type === "GAS") {
    // Turbine cylinder
    ctx.beginPath();
    ctx.roundRect(x, y + 4, 24, 18, 6);
    ctx.fill();
    ctx.stroke();
  } else if (type === "NUCLEAR") {
    // Containment dome
    ctx.beginPath();
    ctx.arc(x + 12, y + 16, 11, Math.PI, 0);
    ctx.lineTo(x + 23, y + 24);
    ctx.lineTo(x + 1, y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a horizontal progress bar.
 */
function drawBar(ctx, x, y, w, h, ratio, color) {
  ctx.fillStyle = "#21262d";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, ratio)) * w, h);
}

/**
 * Render all generators and register interactive hitboxes.
 */
function drawGenerators(ctx, halfW, hudH, mainH, gameState) {
  interactiveRegions.length = 0;
  const pads = getPadRects(halfW, hudH, mainH);

  // Ensure 4 slots exist (3 generators + 1 battery/empty)
  for (let i = 0; i < 4; i++) {
    const pad = pads[i];
    const gen = gameState.generators[i];

    if (!gen || gen.type === "EMPTY") {
      // Empty / Build Slot
      ctx.fillStyle = "#8b949e";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+ BUILD GENERATOR ($2,000)", pad.x + pad.w / 2, pad.y + pad.h / 2);
      ctx.textAlign = "left";

      interactiveRegions.push({
        type: "BUILD",
        index: i,
        x: pad.x,
        y: pad.y,
        w: pad.w,
        h: pad.h,
      });
      continue;
    }

    // Sprite + Title
    drawGeneratorSprite(ctx, gen.type, pad.x + 12, pad.y + 12, gen.active);
    ctx.fillStyle = "#e6edf3";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(`GEN ${gen.id}: ${gen.type}`, pad.x + 44, pad.y + 14);

    // Output readout
    ctx.fillStyle = "#8b949e";
    ctx.font = "12px system-ui, sans-serif";
    const currentMW = gen.active ? gen.outputMW : 0;
    ctx.fillText(`${currentMW} / ${gen.maxMW} MW`, pad.x + 44, pad.y + 32);

    // ON/OFF Toggle Button
    const btnW = 46;
    const btnH = 22;
    const btnX = pad.x + pad.w - btnW - 12;
    const btnY = pad.y + 12;
    ctx.fillStyle = gen.active ? "#238636" : "#da3633";
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(gen.active ? "ON" : "OFF", btnX + btnW / 2, btnY + btnH / 2);
    ctx.textAlign = "left";

    interactiveRegions.push({
      type: "TOGGLE",
      index: i,
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
    });

    // Temp & Fuel Bars
    const barX = pad.x + 14;
    const barW = pad.w - 28;
    const tempColor = gen.temp > 80 ? "#f85149" : gen.temp > 60 ? "#d29922" : "#3fb950";
    ctx.fillStyle = "#8b949e";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(`Temp: ${Math.round(gen.temp)}°C`, barX, pad.y + 58);
    drawBar(ctx, barX, pad.y + 68, barW, 6, gen.temp / 100, tempColor);

    ctx.fillText(`Fuel: ${Math.round(gen.fuel)}%`, barX, pad.y + 84);
    drawBar(ctx, barX, pad.y + 94, barW, 6, gen.fuel / 100, "#58a6ff");

    // Interactive Throttle Slider
    const sliderY = pad.y + pad.h - 24;
    ctx.fillStyle = "#8b949e";
    ctx.fillText(`Throttle: ${Math.round(gen.throttle * 100)}%`, barX, sliderY - 12);
    drawBar(ctx, barX, sliderY, barW, 6, gen.throttle, "#388bfd");

    const knobX = barX + gen.throttle * barW;
    ctx.fillStyle = "#e6edf3";
    ctx.beginPath();
    ctx.arc(knobX, sliderY + 3, 7, 0, Math.PI * 2);
    ctx.fill();

    interactiveRegions.push({
      type: "SLIDER",
      index: i,
      x: barX - 8,
      y: sliderY - 10,
      w: barW + 16,
      h: 26,
      barX,
      barW,
    });
  }
}

/**
 * Attach mouse/pointer controls for toggling and throttling generators.
 */
function initGeneratorControls(canvas, gameState) {
  let draggingSlider = null;

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function updateSlider(region, mouseX) {
    const gen = gameState.generators[region.index];
    if (!gen) return;
    const ratio = Math.max(0, Math.min(1, (mouseX - region.barX) / region.barW));
    gen.throttle = ratio;
    gen.outputMW = Math.round(gen.maxMW * ratio);
  }

  canvas.addEventListener("mousedown", (e) => {
    const pos = getPos(e);
    for (const r of interactiveRegions) {
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) {
        if (r.type === "TOGGLE") {
          const gen = gameState.generators[r.index];
          gen.active = !gen.active;
        } else if (r.type === "SLIDER") {
          draggingSlider = r;
          updateSlider(r, pos.x);
        } else if (r.type === "BUILD") {
          if (gameState.cash >= 2000) {
            gameState.cash -= 2000;
            gameState.generators[r.index] = {
              id: r.index + 1,
              type: "NUCLEAR",
              active: true,
              outputMW: 120,
              maxMW: 150,
              temp: 45,
              fuel: 100,
              throttle: 0.8,
            };
            gameState.alerts[0] = `Built GEN ${r.index + 1} (NUCLEAR)!`;
          } else {
            gameState.alerts[0] = "Not enough cash ($2,000 required).";
          }
        }
        break;
      }
    }
  });

  window.addEventListener("mousemove", (e) => {
    if (!draggingSlider) return;
    updateSlider(draggingSlider, getPos(e).x);
  });

  window.addEventListener("mouseup", () => {
    draggingSlider = null;
  });
}
