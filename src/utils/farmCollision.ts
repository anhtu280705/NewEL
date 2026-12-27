import { FarmZoneId } from '../types';

export interface ColliderRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Compact player boot hitbox half-extents (in % of 16:9 map)
export const PLAYER_RX = 1.4;
export const PLAYER_RY = 1.6;

// Accurate visible obstacle bases for all 3 maps (checked directly against 1280x720 artwork)
export const ZONE_COLLIDERS: Record<FarmZoneId, ColliderRect[]> = {
  farm: [
    // Top cliff left & right (North path 47.4..53.6 stays wide open!)
    { x1: 0, y1: 0, x2: 47.4, y2: 14.5 },
    { x1: 53.6, y1: 0, x2: 100, y2: 14.5 },
    // Left forest border
    { x1: 0, y1: 14, x2: 8.5, y2: 100 },
    // Right forest border (East path 31..42.5 stays wide open!)
    { x1: 93, y1: 14, x2: 100, y2: 31 },
    { x1: 91, y1: 42.5, x2: 100, y2: 100 },
    // Bottom trees
    { x1: 0, y1: 92, x2: 100, y2: 100 },

    // Barn & Silo + barn yard wooden fence
    { x1: 14, y1: 14, x2: 32.5, y2: 31 },
    { x1: 13.5, y1: 28, x2: 15.2, y2: 42.8 },
    { x1: 31.6, y1: 28, x2: 33.2, y2: 42.8 },
    { x1: 13.5, y1: 40.2, x2: 33.2, y2: 42.8 },

    // Farmhouse & Shipping Bin
    { x1: 59.5, y1: 14, x2: 80.5, y2: 34.5 },
    { x1: 84.5, y1: 25, x2: 89.2, y2: 31.2 },

    // Crop garden wooden fence (Top Gate 25.8..32.4 & Bottom Gate 25.8..32.4 open!)
    { x1: 11.8, y1: 46.0, x2: 25.8, y2: 48.6 },
    { x1: 32.4, y1: 46.0, x2: 48.0, y2: 48.6 },
    { x1: 11.8, y1: 46.0, x2: 13.2, y2: 84.8 },
    { x1: 47.0, y1: 46.0, x2: 48.2, y2: 84.8 },
    { x1: 11.8, y1: 81.8, x2: 25.8, y2: 84.8 },
    { x1: 32.4, y1: 81.8, x2: 48.0, y2: 84.8 },

    // Animal pasture L-shaped wooden fence (Top Gate 71.0..77.2 & Bottom Gate 74.0..79.0 open!)
    { x1: 53.2, y1: 42.6, x2: 71.0, y2: 45.6 },
    { x1: 77.2, y1: 42.6, x2: 89.8, y2: 45.6 },
    { x1: 53.2, y1: 42.8, x2: 54.8, y2: 70.2 },
    { x1: 53.2, y1: 67.2, x2: 69.5, y2: 70.2 },
    { x1: 68.0, y1: 67.5, x2: 69.8, y2: 81.8 },
    { x1: 88.2, y1: 42.8, x2: 89.8, y2: 81.8 },
    { x1: 68.2, y1: 79.0, x2: 74.0, y2: 81.8 },
    { x1: 79.0, y1: 79.0, x2: 89.8, y2: 81.8 },

    // Sparkling Pond water
    { x1: 50.5, y1: 77.5, x2: 64.5, y2: 95.5 },
  ],

  town: [
    // Top-left trees/planters, General Store, top cap, Market Stall, Order Board, top-right trees
    { x1: 0, y1: 0, x2: 12.8, y2: 43 },
    { x1: 12.5, y1: 0, x2: 40.5, y2: 34.5 },
    { x1: 40.5, y1: 0, x2: 59.5, y2: 10 },
    { x1: 58.8, y1: 10, x2: 79.0, y2: 37.5 },
    { x1: 81.8, y1: 31, x2: 90.8, y2: 43 },
    { x1: 89.5, y1: 0, x2: 100, y2: 44 },

    // Central stone Fountain
    { x1: 41.4, y1: 41.2, x2: 58.6, y2: 61.8 },

    // Lower-left & lower-right fences/trees (South road 42.8..57.2 stays wide open!)
    { x1: 0, y1: 54.5, x2: 18.8, y2: 100 },
    { x1: 80.8, y1: 54.5, x2: 100, y2: 100 },
    { x1: 18.5, y1: 85.8, x2: 42.8, y2: 100 },
    { x1: 57.2, y1: 85.8, x2: 81.0, y2: 100 },

    // Solid NPC cores (Cô Lan & Anh Minh)
    { x1: 29.4, y1: 41.5, x2: 32.6, y2: 45.2 },
    { x1: 66.4, y1: 38.5, x2: 69.6, y2: 42.2 },
  ],

  woods: [
    // Forest perimeter (West trail 43.2..59.8 stays wide open!)
    { x1: 0, y1: 0, x2: 100, y2: 24 },
    { x1: 0, y1: 23, x2: 13.5, y2: 43.2 },
    { x1: 0, y1: 59.8, x2: 14.5, y2: 100 },
    { x1: 14, y1: 85.5, x2: 100, y2: 100 },
    { x1: 92, y1: 23, x2: 100, y2: 100 },

    // Weather Shrine pedestal base
    { x1: 46.8, y1: 18, x2: 53.2, y2: 28.0 },

    // Lake water surrounding walkable wooden Fishing Pier (45.5..69.5, 54.2..67.6 stays open!)
    { x1: 47.8, y1: 32.8, x2: 92, y2: 54.2 },
    { x1: 69.5, y1: 53.8, x2: 92, y2: 90.0 },
    { x1: 47.8, y1: 67.6, x2: 92, y2: 90.0 },
  ],

  mines: [
    // Cavern perimeter rock walls (minecart exit y: 68..87 stays open!)
    { x1: 0, y1: 0, x2: 100, y2: 20 },
    { x1: 0, y1: 19, x2: 10, y2: 68 },
    { x1: 0, y1: 87, x2: 14, y2: 100 },
    { x1: 12, y1: 89, x2: 100, y2: 100 },
    { x1: 91, y1: 19, x2: 100, y2: 100 },
    // Blacksmith Forge & Anvil footprint
    { x1: 13.5, y1: 18, x2: 31.5, y2: 34.5 },
  ],
};

function overlapsAny(zone: FarmZoneId, x: number, y: number): boolean {
  const list = ZONE_COLLIDERS[zone];
  const lx = x - PLAYER_RX;
  const rx = x + PLAYER_RX;
  const ty = y - PLAYER_RY;
  const by = y + PLAYER_RY;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    if (rx > r.x1 && lx < r.x2 && by > r.y1 && ty < r.y2) {
      return true;
    }
  }
  return false;
}

export function isWalkablePoint(zone: FarmZoneId, x: number, y: number): boolean {
  if (x < 2 || x > 98 || y < 3 || y > 97) return false;
  return !overlapsAny(zone, x, y);
}

/** Axis-separated X then Y sliding so the Farmer smoothly glides along walls & fences */
export function resolveSlideMove(
  zone: FarmZoneId,
  curX: number,
  curY: number,
  targetX: number,
  targetY: number
): { x: number; y: number; blockedX: boolean; blockedY: boolean } {
  let outX = curX;
  let outY = curY;
  let blockedX = false;
  let blockedY = false;

  // If player somehow started overlapped, allow escape movement toward freer space
  const currentlyStuck = !isWalkablePoint(zone, curX, curY);
  if (currentlyStuck) {
    return {
      x: Math.max(2, Math.min(98, targetX)),
      y: Math.max(3, Math.min(97, targetY)),
      blockedX: false,
      blockedY: false,
    };
  }

  if (targetX !== curX) {
    if (isWalkablePoint(zone, targetX, outY)) {
      outX = targetX;
    } else {
      blockedX = true;
    }
  }

  if (targetY !== curY) {
    if (isWalkablePoint(zone, outX, targetY)) {
      outY = targetY;
    } else {
      blockedY = true;
    }
  }

  return { x: outX, y: outY, blockedX, blockedY };
}

/** Expanding ring search to snap any clicked obstacle (pond, NPC, barn, tree) to closest legal spot */
export function findNearestWalkable(
  zone: FarmZoneId,
  x: number,
  y: number
): { x: number; y: number } {
  const cx = Math.max(2.5, Math.min(97.5, x));
  const cy = Math.max(3.5, Math.min(96.5, y));
  if (isWalkablePoint(zone, cx, cy)) return { x: cx, y: cy };

  for (let radius = 1.5; radius <= 28; radius += 1.5) {
    const steps = Math.max(12, Math.round(radius * 3));
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(ang) * radius;
      const py = cy + Math.sin(ang) * radius * 0.85;
      if (isWalkablePoint(zone, px, py)) {
        return { x: px, y: py };
      }
    }
  }
  return { x: 50, y: 50 };
}

function hasClearLineOfSight(
  zone: FarmZoneId,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): boolean {
  const dist = Math.hypot(x1 - x0, (y1 - y0) * 0.5625);
  const steps = Math.max(2, Math.ceil(dist / 0.9));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!isWalkablePoint(zone, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) {
      return false;
    }
  }
  return true;
}

const GRID_W = 50; // 2.0% width per cell
const GRID_H = 28; // 3.57% height per cell

function cellToWorld(gx: number, gy: number): { x: number; y: number } {
  return {
    x: (gx + 0.5) * (100 / GRID_W),
    y: (gy + 0.5) * (100 / GRID_H),
  };
}

function worldToCell(x: number, y: number): { gx: number; gy: number } {
  return {
    gx: Math.max(0, Math.min(GRID_W - 1, Math.floor((x / 100) * GRID_W))),
    gy: Math.max(0, Math.min(GRID_H - 1, Math.floor((y / 100) * GRID_H))),
  };
}

/** Fast 8-direction A* pathfinder with corner-cutting guard & greedy line-of-sight smoothing */
export function findWalkPath(
  zone: FarmZoneId,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number
): Array<{ x: number; y: number }> {
  const start = findNearestWalkable(zone, startX, startY);
  const goal = findNearestWalkable(zone, goalX, goalY);

  // Fast O(1) path if straight line is already clear
  if (hasClearLineOfSight(zone, start.x, start.y, goal.x, goal.y)) {
    return [goal];
  }

  // Build compact walkability lookup grid for this zone
  const total = GRID_W * GRID_H;
  const walkable = new Uint8Array(total);
  for (let gy = 0; gy < GRID_H; gy++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const p = cellToWorld(gx, gy);
      walkable[gy * GRID_W + gx] = isWalkablePoint(zone, p.x, p.y) ? 1 : 0;
    }
  }

  const sc = worldToCell(start.x, start.y);
  const gc = worldToCell(goal.x, goal.y);
  const startIdx = sc.gy * GRID_W + sc.gx;
  const goalIdx = gc.gy * GRID_W + gc.gx;
  walkable[startIdx] = 1;
  walkable[goalIdx] = 1;

  const gScore = new Float32Array(total);
  const fScore = new Float32Array(total);
  const cameFrom = new Int32Array(total);
  const inOpen = new Uint8Array(total);
  const closed = new Uint8Array(total);

  gScore.fill(Infinity);
  fScore.fill(Infinity);
  cameFrom.fill(-1);

  const open: number[] = [startIdx];
  inOpen[startIdx] = 1;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gc.gx - sc.gx, gc.gy - sc.gy);

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [1, -1, 1.414],
    [-1, 1, 1.414],
    [-1, -1, 1.414],
  ];

  let found = false;
  let guard = 0;

  while (open.length > 0 && guard < 1800) {
    guard += 1;
    let bestPos = 0;
    let current = open[0];
    let bestF = fScore[current];
    for (let i = 1; i < open.length; i++) {
      const idx = open[i];
      if (fScore[idx] < bestF) {
        bestF = fScore[idx];
        current = idx;
        bestPos = i;
      }
    }

    if (current === goalIdx) {
      found = true;
      break;
    }

    open.splice(bestPos, 1);
    inOpen[current] = 0;
    closed[current] = 1;

    const cx = current % GRID_W;
    const cy = Math.floor(current / GRID_W);

    for (let d = 0; d < dirs.length; d++) {
      const [dx, dy, cost] = dirs[d];
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H) continue;
      const nIdx = ny * GRID_W + nx;
      if (closed[nIdx] || !walkable[nIdx]) continue;

      // Prevent diagonal corner-cutting through solid fences/walls
      if (dx !== 0 && dy !== 0) {
        if (!walkable[cy * GRID_W + nx] || !walkable[ny * GRID_W + cx]) continue;
      }

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(gc.gx - nx, gc.gy - ny);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) {
    return [goal];
  }

  // Reconstruct raw grid path
  const raw: Array<{ x: number; y: number }> = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    const gx = cur % GRID_W;
    const gy = Math.floor(cur / GRID_W);
    raw.push(cellToWorld(gx, gy));
    cur = cameFrom[cur];
  }
  raw.reverse();
  if (raw.length > 0) {
    raw[raw.length - 1] = goal;
  } else {
    raw.push(goal);
  }

  // Greedy line-of-sight smoothing for natural diagonal walking
  const smoothed: Array<{ x: number; y: number }> = [];
  let anchor = start;
  let i = 0;
  while (i < raw.length) {
    let farthest = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (hasClearLineOfSight(zone, anchor.x, anchor.y, raw[j].x, raw[j].y)) {
        farthest = j;
        break;
      }
    }
    smoothed.push(raw[farthest]);
    anchor = raw[farthest];
    i = farthest + 1;
  }

  return smoothed.length > 0 ? smoothed : [goal];
}
