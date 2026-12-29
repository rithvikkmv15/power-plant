/**
 * Phase 16: Sprite Collision System — Sprites, Static Obstacles & Moving Hazards
 */

/**
 * Check if a circle { x, y, r } intersects a rectangle { x, y, w, h }.
 */
function circleIntersectsRect(circle, rect) {
  const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

/**
 * Resolve collisions between moving hazards, static obstacles, and generator sprites.
 */
function updateSpriteCollisions(gameState, simDt, w, h, hudH, mainH, halfW) {
  if (!gameState.hazards) return;

  // 1. Hazard vs. Static Obstacles (bounce)
  if (typeof getObstacleRects === "function") {
    const obstacles = getObstacleRects(w, h);
    for (const haz of gameState.hazards) {
      for (const obs of obstacles) {
        if (circleIntersectsRect(haz, obs)) {
          haz.vx *= -1;
          haz.vy *= -1;
          haz.x += haz.vx * simDt * 2;
          haz.y += haz.vy * simDt * 2;
        }
      }
    }
  }

  // 2. Hazard vs. Generator Sprites (thermal/electrical interference)
  if (typeof getPadRects === "function") {
    const pads = getPadRects(halfW, hudH, mainH);
    for (let i = 0; i < pads.length; i++) {
      const gen = gameState.generators[i];
      if (!gen || !gen.active) continue;

      for (const haz of gameState.hazards) {
        if (circleIntersectsRect(haz, pads[i])) {
          gen.temp = Math.min(105, gen.temp + 2.5 * simDt);
          gameState.alerts[0] = `COLLISION: ${haz.label} affecting GEN ${gen.id}!`;
        }
      }
    }
  }
}
