/**
 * Optical raytracing & polariscope reflection engine.
 * Computes light beams, cross-filter polarization/splitting,
 * angled bumper wall rebounds, spore dead-ends, and bridge illumination.
 */

const DEG_TO_RAD = Math.PI / 180;
const MAX_RAY_DIST = 2200;
const MAX_BOUNCES = 18;

export function getBumperEndpoints(bumper) {
  const rad = bumper.angleDeg * DEG_TO_RAD;
  const half = bumper.length / 2;
  const dx = Math.cos(rad) * half;
  const dy = Math.sin(rad) * half;
  return {
    x1: bumper.cx - dx,
    y1: bumper.cy - dy,
    x2: bumper.cx + dx,
    y2: bumper.cy + dy,
    nx: -Math.sin(rad),
    ny: Math.cos(rad)
  };
}

function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-6) return null;

  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t > 0.6 && u >= 0 && u <= 1) {
    return { t, x: ox + dx * t, y: oy + dy * t };
  }
  return null;
}

function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  const t = t1 > 0.6 ? t1 : t2 > 0.6 ? t2 : -1;
  if (t <= 0.6) return null;
  return { t, x: ox + dx * t, y: oy + dy * t };
}

function intersectRayAABB(ox, oy, dx, dy, box) {
  const invX = Math.abs(dx) > 1e-8 ? 1 / dx : 1e8;
  const invY = Math.abs(dy) > 1e-8 ? 1 / dy : 1e8;

  const tx1 = (box.x - ox) * invX;
  const tx2 = (box.x + box.w - ox) * invX;
  let tmin = Math.min(tx1, tx2);
  let tmax = Math.max(tx1, tx2);

  const ty1 = (box.y - oy) * invY;
  const ty2 = (box.y + box.h - oy) * invY;
  tmin = Math.max(tmin, Math.min(ty1, ty2));
  tmax = Math.min(tmax, Math.max(ty1, ty2));

  if (tmax >= Math.max(0.6, tmin)) {
    const t = tmin > 0.6 ? tmin : tmax;
    if (t > 0.6) {
      return { t, x: ox + dx * t, y: oy + dy * t };
    }
  }
  return null;
}

function segmentIntersectsAABB(x1, y1, x2, y2, box) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;

  const checks = [
    [-dx, x1 - box.x],
    [dx, box.x + box.w - x1],
    [-dy, y1 - box.y],
    [dy, box.y + box.h - y1]
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }

  if (t0 <= t1) {
    return {
      hx1: x1 + dx * t0,
      hy1: y1 + dy * t0,
      hx2: x1 + dx * t1,
      hy2: y1 + dy * t1
    };
  }
  return null;
}

/**
 * Traces all emitters, cross-filters, rebounds, hazards, and bridge stress lines.
 * Mutates runtime flags on filters, bumpers, bridges, and hazards for rendering & gameplay.
 */
export function computeOptics(state, worldWidth, worldHeight) {
  const segments = [];
  const sparks = [];

  for (const f of state.filters) {
    f.energized = false;
  }
  for (const b of state.bumpers) {
    b.hitThisFrame = false;
  }
  for (const br of state.bridges) {
    br.lit = false;
    br.hitSpans = [];
  }

  const emittedFilterIds = new Set();
  const rayQueue = [];

  for (const emitter of state.emitters) {
    const rad = emitter.angleDeg * DEG_TO_RAD;
    rayQueue.push({
      ox: emitter.x,
      oy: emitter.y,
      dx: Math.cos(rad),
      dy: Math.sin(rad),
      color: emitter.color || "#4af2d0",
      depth: 0,
      ignoreFilter: null,
      ignoreBumper: null
    });
  }

  while (rayQueue.length > 0) {
    const ray = rayQueue.shift();
    if (ray.depth > MAX_BOUNCES) continue;

    let bestT = MAX_RAY_DIST;
    let bestHit = null;

    // 1. Check world bounds (clip ray inside canvas)
    const edges = [
      [0, 0, worldWidth, 0],
      [worldWidth, 0, worldWidth, worldHeight],
      [worldWidth, worldHeight, 0, worldHeight],
      [0, worldHeight, 0, 0]
    ];
    for (const [ex1, ey1, ex2, ey2] of edges) {
      const hit = intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, ex1, ey1, ex2, ey2);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestHit = { kind: "wall", x: hit.x, y: hit.y };
      }
    }

    // 2. Check stone pillars / blockers
    for (const pillar of state.pillars) {
      const hit = intersectRayAABB(ray.ox, ray.oy, ray.dx, ray.dy, pillar);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestHit = { kind: "pillar", x: hit.x, y: hit.y };
      }
    }

    // 3. Check angled bumper walls
    for (const bumper of state.bumpers) {
      if (bumper === ray.ignoreBumper) continue;
      const seg = getBumperEndpoints(bumper);
      const hit = intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, seg.x1, seg.y1, seg.x2, seg.y2);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestHit = {
          kind: "bumper",
          x: hit.x,
          y: hit.y,
          bumper,
          nx: seg.nx,
          ny: seg.ny
        };
      }
    }

    // 4. Check rotatable cross-filters
    for (const filter of state.filters) {
      if (filter === ray.ignoreFilter) continue;
      const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, filter.x, filter.y, filter.radius);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestHit = {
          kind: "filter",
          x: filter.x,
          y: filter.y,
          contactX: hit.x,
          contactY: hit.y,
          filter
        };
      }
    }

    // 5. Check active spore hazards (dormant spores let light pass through)
    for (const hazard of state.hazards) {
      if (!hazard.isActive) continue;
      const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, hazard.x, hazard.y, hazard.beamRadius);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestHit = {
          kind: "spore",
          x: hit.x,
          y: hit.y,
          hazard
        };
      }
    }

    const endX = bestHit ? bestHit.x : ray.ox + ray.dx * MAX_RAY_DIST;
    const endY = bestHit ? bestHit.y : ray.oy + ray.dy * MAX_RAY_DIST;

    segments.push({
      x1: ray.ox,
      y1: ray.oy,
      x2: endX,
      y2: endY,
      color: ray.color,
      depth: ray.depth
    });

    // Check transparent bridges intersected by this ray segment
    for (const bridge of state.bridges) {
      const span = segmentIntersectsAABB(ray.ox, ray.oy, endX, endY, bridge);
      if (span) {
        bridge.lit = true;
        bridge.hitSpans.push({ ...span, color: ray.color });
      }
    }

    if (!bestHit) continue;

    if (bestHit.kind === "bumper") {
      bestHit.bumper.hitThisFrame = true;
      let { nx, ny } = bestHit;
      // Double-sided normal alignment
      if (ray.dx * nx + ray.dy * ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const dot = ray.dx * nx + ray.dy * ny;
      const rx = ray.dx - 2 * dot * nx;
      const ry = ray.dy - 2 * dot * ny;
      const len = Math.hypot(rx, ry) || 1;

      sparks.push({ x: bestHit.x, y: bestHit.y, color: ray.color, kind: "rebound" });

      rayQueue.push({
        ox: bestHit.x + (rx / len) * 0.8,
        oy: bestHit.y + (ry / len) * 0.8,
        dx: rx / len,
        dy: ry / len,
        color: ray.color,
        depth: ray.depth + 1,
        ignoreFilter: null,
        ignoreBumper: bestHit.bumper
      });
    } else if (bestHit.kind === "filter") {
      const filter = bestHit.filter;
      filter.energized = true;
      sparks.push({ x: bestHit.contactX, y: bestHit.contactY, color: ray.color, kind: "filter" });

      if (!emittedFilterIds.has(filter.id)) {
        emittedFilterIds.add(filter.id);
        const primaryRad = filter.angleDeg * DEG_TO_RAD;
        const dirs = [primaryRad];
        if (filter.isSplitter) {
          dirs.push(primaryRad + Math.PI / 2);
        }

        for (let i = 0; i < dirs.length; i++) {
          const dRad = dirs[i];
          const dx = Math.cos(dRad);
          const dy = Math.sin(dRad);
          rayQueue.push({
            ox: filter.x + dx * (filter.radius * 0.65),
            oy: filter.y + dy * (filter.radius * 0.65),
            dx,
            dy,
            color: i === 1 ? filter.splitColor || "#c882ff" : filter.beamColor || ray.color,
            depth: ray.depth + 1,
            ignoreFilter: filter,
            ignoreBumper: null
          });
        }
      }
    } else if (bestHit.kind === "spore") {
      sparks.push({ x: bestHit.x, y: bestHit.y, color: "#ff5c8a", kind: "spore" });
    } else if (bestHit.kind === "pillar") {
      sparks.push({ x: bestHit.x, y: bestHit.y, color: ray.color, kind: "pillar" });
    }
  }

  return { segments, sparks };
}
