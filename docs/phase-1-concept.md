# Phase 1: Game Concept & Planning — Power Plant Simulation

## 1. Game Concept
A real-time **Power Plant Simulation & Management** game where the player acts as the Chief Grid Operator. You must balance electricity generation with fluctuating city demand, manage fuel and cooling systems, prevent catastrophic meltdowns or blackouts, and expand your facility from a single generator into a multi-source power grid.

---

## 2. Objectives

### Primary Objectives
- **Meet Grid Demand:** Keep total power output (MW) matched to the city's real-time demand curve.
- **Maintain Plant Stability:** Keep reactor/boiler temperatures, pressure, and grid frequency within safe operating thresholds.
- **Grow & Modernize:** Earn revenue from delivered megawatt-hours (MWh) to unlock cleaner, higher-capacity, and more efficient energy sources.

### Failure States (Game Over / Penalties)
- **Blackout:** Prolonged under-generation causes grid collapse, heavy fines, and loss of public trust.
- **Overload / Meltdown:** Ignoring overheating or over-pressurization triggers emergency shutdowns, equipment damage, or catastrophic failure.
- **Bankruptcy:** Running out of funds to purchase fuel or repair critical components.

---

## 3. Core Rules & Mechanics

1. **Supply vs. Demand Balance**
   - Demand fluctuates dynamically by time of day (morning peak, midday dip, evening surge) and weather/events (heatwaves, storms).
   - **Under-supply** drains backup batteries and risks brownouts/blackouts.
   - **Over-supply** wastes fuel and strains grid frequency unless stored in battery banks.

2. **Resource & Fuel Management**
   - Each generator type consumes specific inputs (e.g., Coal, Natural Gas, Uranium, or relies on Wind/Solar availability).
   - Fuel must be ordered/restocked before reserves hit zero.

3. **Thermal & Maintenance Rules**
   - High output generates heat; cooling systems (water pumps, cooling towers) must scale with load.
   - Equipment degrades over time; scheduling maintenance prevents sudden breakdowns during peak hours.

4. **Economy & Upgrades**
   - **Income:** Paid per MWh delivered on-target.
   - **Expenses:** Fuel costs, staff/upkeep, cooling water, and repair bills.
   - **Progression:** Unlockable tech tree (e.g., Coal → Gas Turbine → Nuclear → Solar/Wind + Grid Batteries).

---

## 4. Gameplay Flow

### A. Minute-to-Minute Loop (Core Loop)
1. **Monitor** incoming demand forecast, generator output, and temperature gauges.
2. **Adjust** throttle/output levels, toggle backup generators, or route power to/from batteries.
3. **React** to alerts (cooling failure, fuel low, sudden demand spike).
4. **Collect** revenue and reinvest into repairs, fuel, or new modules.

### B. Shift / Day Cycle
- **Morning Ramp-Up:** Prepare base-load generators for rising demand.
- **Midday Operations:** Optimize efficiency, perform maintenance, and charge batteries.
- **Evening Peak:** Handle maximum load using peaker plants and stored energy.
- **Night Low:** Scale down output, restock fuel, and review daily financial/stability report.

### C. Long-Term Progression
- **Early Game:** Single coal/gas plant, manual valve/throttle control, tight budget.
- **Mid Game:** Multiple generators, battery storage, automated safety relays.
- **Late Game:** Hybrid renewable + nuclear grid, city-wide expansion, extreme weather events.
