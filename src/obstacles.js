/**
 * Phase 10: Static Obstacles — Level 1 Fixed Obstacles & AABB Collision Detection
 */

const LEVEL_1_OBSTACLES = [
  { id: "obs-1", label: "HV TRANSFORMER", xRatio: 0.54, yRatio: 0.42, w: 96, h: 42 },
  { id: "obs-2", label: "COOLING CONDUIT", xRatio: 0.78, yRatio: 0.42, w: 110, h: 36 },
  { id: "obs-3", label: "SAFETY BARRIER", xRatio: 0.66, yRatio: 0.56, w: 120, h: 28 },
];

/**
 * Resolve obstacle screen coordinates for the current canvas size.
 */
function getObstacleRects(w, h) {
  return LEVEL_1_OBSTACLES.map((obs) => ({
    ...obs,
    x: Math.round(w * obs.xRatio),
    y: Math.round(h * obs.yRatio),
  }));
}

/**
 * AABB collision check between two rectangles { x, y, w, h }.
 */
function isColliding(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Check if a target rectangle collides with any Level 1 static obstacle.
 */
function checkObstacleCollision(targetRect, w, h) {
  const obstacles = getObstacleRects(w, h);
  for (const obs of obstacles) {
    if (isColliding(targetRect, obs)) {
      return obs;
    }
  }
  return null;
}

/**
 * Render Level 1 static obstacles with industrial hazard styling.
 */
function drawObstacles(ctx, w, h) {
  const obstacles = getObstacleRects(w, h);

  ctx.save();
  for (const obs of obstacles) {
    // Base block
    ctx.fillStyle = "#21262d";
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

    // Caution border
    ctx.strokeStyle = "#d29922";
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

    // Label
    ctx.fillStyle = "#d29922";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(obs.label, obs.x + obs.w / 2, obs.y + obs.h / 2);
  }
  ctx.restore();
}
