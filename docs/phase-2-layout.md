# Phase 2: Single-Screen 2D Screen Layout Design

A single-screen, no-scroll 2D layout designed for **16:9 (1920×1080 / 1280×720)** so the player can monitor generation, grid flow, and city demand at a glance.

---

## 1. Screen Wireframe

```text
+-----------------------------------------------------------------------------------+
| [CASH: $12,450 (+$85/s)]  [DEMAND: 140 MW | OUTPUT: 145 MW]  [FREQ: 60.0Hz] [1x 2x]|
+-----------------------------------------+-----------------------------------------+
|           POWER PLANT ZONE              |             POWER GRID ZONE             |
|                                         |                                         |
|  +---------------+   +---------------+  |         +-------------------+           |
|  | GEN 1: COAL   |   | GEN 2: GAS    |  |         |   MAIN SUBSTATION |           |
|  | [ON] 80/100MW |   | [ON] 65/80 MW |  |   ====> |   Load: 92%       |           |
|  | Temp: [|||| ] |   | Temp: [|||  ] |  |         +---------+---------+           |
|  | Fuel: [|||||] |   | Fuel: [|||| ] |  |                   |                     |
|  | Throttle: [o] |   | Throttle: [o] |  |       +-----------+-----------+         |
|  +---------------+   +---------------+  |       |           |           |         |
|                                         |       v           v           v         |
|  +---------------+   +---------------+  |   +-------+   +-------+   +-------+     |
|  | GEN 3: EMPTY  |   | BATTERY BANK  |  |   | RES.  |   | IND.  |   | COMM. |     |
|  | [+ Build Gen] |   | Charge: 78%   |  |   | 45 MW |   | 60 MW |   | 35 MW |     |
|  +---------------+   +---------------+  |   | [OK]  |   | [OK]  |   | [OK]  |     |
|                                         |   +-------+   +-------+   +-------+     |
|  [COOLING TOWERS: 85% Efficiency]       |   [CITY STATUS: STABLE]                 |
+-----------------------------------------+-----------------------------------------+
| [BUILD / UPGRADE]  [BUY FUEL]  [MAINTENANCE]  [SCRAM] | ALERT: Evening peak soon! |
+-----------------------------------------------------------------------------------+
```

---

## 2. Zone Breakdown

### A. Top HUD Bar (~10% height)
- **Economy:** Current Cash (`$`) and live Net Income (`$/sec`).
- **Grid Balance:** Total City Demand (`MW`) vs. Total Plant Output (`MW`) with a color-coded balance bar.
- **Stability:** Grid Frequency (`60.0 Hz` nominal) or System Health indicator.
- **Time & Speed:** Day/Shift clock (e.g., `Day 3 - 18:30`) + Pause / `1x` / `2x` speed buttons.

### B. Left/Center: Power Plant & Generators Zone (~50% width)
- **Generator Slots (2×2 or 3×2 Grid):**
  - Each active generator card shows: **Type** (Coal, Gas, Nuclear, Solar/Wind), **On/Off Toggle**, **Output (`MW`)**, **Temperature Bar**, **Fuel/Resource Bar**, and a **Throttle Slider**.
  - Empty slots display a **`+ Build Generator`** button.
- **Battery Bank:** Shows stored energy (`MWh` / `%`) and whether it is **Charging** or **Discharging**.
- **Cooling System:** Global or per-unit cooling status indicator (e.g., Water Pumps / Cooling Towers).

### C. Right: Power Grid & City Zone (~50% width)
- **Main Substation / Busbar:** Central hub receiving power from all active generators and batteries.
- **Animated Power Lines:** Lines connecting generators → substation → city districts. Line thickness/speed/color reflects power flow and congestion.
- **City District Nodes:**
  - **Residential**, **Industrial**, and **Commercial** blocks.
  - Each shows its current **Demand (`MW`)** and **Status** (`OK` / `Brownout` / `Blackout`).

### D. Bottom Control & Alert Bar (~12% height)
- **Action Buttons:** `Build / Upgrade`, `Buy Fuel`, `Schedule Maintenance`, and `Emergency SCRAM` (instant shutdown).
- **Alert Ticker:** Scrolling or highlighted warnings (e.g., *"Gen 1 Overheating!"*, *"Fuel Low"*, *"Heatwave Incoming"*).

---

## 3. Visual & Color Coding
- **Green:** Normal operation, balanced supply/demand.
- **Yellow / Amber:** High load (>85%), warming up, or low fuel.
- **Red (pulsing):** Overheating, overload, or blackout risk.
- **Cyan / Blue:** Cooling systems and battery charging/discharging.
