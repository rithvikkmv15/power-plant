/**
 * Phase 7: Power Generation System — Fuel, Thermal, Battery & Demand Simulation
 */

const BASE_DEMANDS = {
  RESIDENTIAL: 45,
  INDUSTRIAL: 60,
  COMMERCIAL: 35,
};

/**
 * Update all generators, battery bank, and city demand for the current tick.
 */
function updatePowerGeneration(gameState, simDt) {
  // 1. Update each generator's fuel, temperature, and output
  for (const gen of gameState.generators) {
    if (!gen || gen.type === "EMPTY") continue;

    if (gen.active && gen.fuel > 0) {
      const targetMW = gen.maxMW * gen.throttle;
      gen.outputMW += (targetMW - gen.outputMW) * Math.min(1, simDt * 3);

      // Fuel burn (% per second scaled by throttle)
      const burnRate = gen.type === "NUCLEAR" ? 0.3 : gen.type === "COAL" ? 0.8 : 1.1;
      gen.fuel = Math.max(0, gen.fuel - gen.throttle * burnRate * simDt);

      if (gen.fuel <= 0) {
        gen.active = false;
        gen.outputMW = 0;
        gameState.alerts[0] = `GEN ${gen.id} (${gen.type}) ran out of fuel!`;
      }

      // Thermal buildup vs. cooling
      const heatGain = gen.throttle * 4.5;
      const cooling = gameState.coolingEfficiency * 3.8;
      gen.temp = Math.max(25, Math.min(105, gen.temp + (heatGain - cooling) * simDt));

      if (gen.temp >= 100) {
        gen.active = false;
        gen.outputMW = 0;
        gameState.alerts[0] = `EMERGENCY TRIP: GEN ${gen.id} overheated!`;
      } else if (gen.temp >= 90) {
        gameState.alerts[0] = `WARNING: GEN ${gen.id} temperature critical (${Math.round(gen.temp)}°C)!`;
      }
    } else {
      gen.outputMW = Math.max(0, gen.outputMW - gen.maxMW * simDt);
      gen.temp = Math.max(25, gen.temp - 4.0 * simDt);
    }
  }

  // 2. Dynamic City Demand based on timeOfDay (minutes since midnight)
  const hour = gameState.timeOfDay / 60;
  // Morning peak (~09:00) & Evening peak (~19:00)
  const timeFactor = 0.85 + 0.25 * Math.sin(((hour - 6) / 24) * Math.PI * 2);

  let totalDemand = 0;
  for (const dist of gameState.districts) {
    const base = BASE_DEMANDS[dist.name] || 40;
    dist.demandMW = Math.round(base * timeFactor);
    totalDemand += dist.demandMW;
  }

  // 3. Battery Bank Charge / Discharge
  const totalGenOutput = gameState.generators.reduce(
    (sum, g) => sum + (g.active ? g.outputMW : 0),
    0
  );
  const netPower = totalGenOutput - totalDemand;
  const bat = gameState.battery;

  if (netPower > 1 && bat.chargeMWh < bat.capacityMWh) {
    bat.status = "CHARGING";
    bat.chargeMWh = Math.min(bat.capacityMWh, bat.chargeMWh + netPower * 0.05 * simDt);
  } else if (netPower < -1 && bat.chargeMWh > 0) {
    bat.status = "DISCHARGING";
    bat.chargeMWh = Math.max(0, bat.chargeMWh + netPower * 0.05 * simDt);
  } else {
    bat.status = "IDLE";
  }

  // 4. Update District Status (OK / BROWNOUT / BLACKOUT)
  const effectiveSupply = totalGenOutput + (bat.status === "DISCHARGING" ? Math.abs(netPower) : 0);
  const ratio = totalDemand > 0 ? effectiveSupply / totalDemand : 1;

  for (const dist of gameState.districts) {
    if (ratio >= 0.95) {
      dist.status = "OK";
    } else if (ratio >= 0.7) {
      dist.status = "BROWNOUT";
    } else {
      dist.status = "BLACKOUT";
    }
  }
}
