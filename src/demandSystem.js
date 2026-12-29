/**
 * Phase 8: Power Demand System — Electricity Demand & Consumption Tracking
 */

const DEMAND_EVENTS = [
  { name: "NORMAL", multiplier: 1.0, alert: "Grid demand normal." },
  { name: "HEATWAVE", multiplier: 1.25, alert: "HEATWAVE: City cooling demand +25%!" },
  { name: "INDUSTRIAL SURGE", multiplier: 1.15, alert: "INDUSTRIAL SURGE: Factory load +15%!" },
];

let eventTimer = 0;
let historyTimer = 0;

/**
 * Initialize consumption tracking fields on gameState if not present.
 */
function ensureDemandState(gameState) {
  if (!gameState.consumption) {
    gameState.consumption = {
      totalConsumedMWh: 0,
      peakDemandMW: 0,
      blackoutSeconds: 0,
      activeEvent: DEMAND_EVENTS[0],
      history: [], // { demand, supply }
    };
  }
}

/**
 * Update electricity demand events and cumulative consumption tracking.
 */
function updateDemandTracking(gameState, simDt) {
  ensureDemandState(gameState);
  const c = gameState.consumption;

  // Cycle demand events every ~25 in-game seconds
  eventTimer += simDt;
  if (eventTimer >= 25) {
    eventTimer = 0;
    const nextIdx = Math.floor(Math.random() * DEMAND_EVENTS.length);
    c.activeEvent = DEMAND_EVENTS[nextIdx];
    gameState.alerts[0] = c.activeEvent.alert;
  }

  // Apply active event multiplier to districts
  const mult = c.activeEvent.multiplier;
  let totalDemand = 0;
  for (const dist of gameState.districts) {
    dist.demandMW = Math.round(dist.demandMW * mult);
    totalDemand += dist.demandMW;
  }

  const totalSupply = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );

  // Track peak demand & cumulative MWh consumed
  if (totalDemand > c.peakDemandMW) {
    c.peakDemandMW = totalDemand;
  }
  const deliveredMW = Math.min(totalSupply, totalDemand);
  c.totalConsumedMWh += (deliveredMW * simDt) / 3600 * 60; // scaled for visible gameplay

  if (totalSupply < totalDemand * 0.7) {
    c.blackoutSeconds += simDt;
  }

  // Record history sample every 0.5s
  historyTimer += simDt;
  if (historyTimer >= 0.5) {
    historyTimer = 0;
    c.history.push({ demand: totalDemand, supply: totalSupply });
    if (c.history.length > 30) c.history.shift();
  }
}

/**
 * Draw consumption stats and a mini Demand vs Supply chart in the Power Grid Zone.
 */
function drawDemandTracker(ctx, w, h, hudH, barH, mainH, halfW, gameState) {
  ensureDemandState(gameState);
  const c = gameState.consumption;
  const rightW = w - halfW;
  const boxX = halfW + 24;
  const boxW = rightW - 48;
  const boxY = hudH + mainH - 36;

  ctx.save();
  ctx.fillStyle = "#8b949e";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `CONSUMED: ${c.totalConsumedMWh.toFixed(1)} MWh   |   PEAK: ${c.peakDemandMW} MW   |   EVENT: ${c.activeEvent.name}`,
    boxX,
    boxY
  );
  ctx.restore();
}
