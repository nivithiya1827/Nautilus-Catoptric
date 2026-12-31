(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});

  const WORLD_W = 1280;
  const WORLD_H = 720;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function normalize(x, y) {
    const len = Math.hypot(x, y);
    if (len < 1e-8) return { x: 1, y: 0, len: 0 };
    return { x: x / len, y: y / len, len };
  }

  function wrapAngle(rad) {
    while (rad > Math.PI) rad -= Math.PI * 2;
    while (rad < -Math.PI) rad += Math.PI * 2;
    return rad;
  }

  function lerpAngle(a, b, t) {
    return a + wrapAngle(b - a) * t;
  }

  function raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-8) return null;

    const qx = x1 - ox;
    const qy = y1 - oy;
    const t = (qx * sy - qy * sx) / denom;
    const u = (qx * dy - qy * dx) / denom;

    if (t > 0.001 && u >= 0 && u <= 1) {
      const n = normalize(-sy, sx);
      const dot = dx * n.x + dy * n.y;
      const nx = dot < 0 ? n.x : -n.x;
      const ny = dot < 0 ? n.y : -n.y;
      return {
        t,
        u,
        x: ox + dx * t,
        y: oy + dy * t,
        nx,
        ny
      };
    }
    return null;
  }

  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;

    const sqrtDisc = Math.sqrt(disc);
    let t = (-b - sqrtDisc) / (2 * a);
    if (t <= 0.001) {
      t = (-b + sqrtDisc) / (2 * a);
    }
    if (t <= 0.001) return null;

    const hx = ox + dx * t;
    const hy = oy + dy * t;
    const n = normalize(hx - cx, hy - cy);
    return { t, x: hx, y: hy, nx: n.x, ny: n.y };
  }

  function reflectVector(dx, dy, nx, ny) {
    const dot = dx * nx + dy * ny;
    const rx = dx - 2 * dot * nx;
    const ry = dy - 2 * dot * ny;
    const n = normalize(rx, ry);
    return { x: n.x, y: n.y };
  }

  function computeMirrorGeometry(r) {
    const tx = Math.cos(r.angle);
    const ty = Math.sin(r.angle);
    const nx = -ty;
    const ny = tx;
    return {
      ax: r.x - tx * r.halfLength,
      ay: r.y - ty * r.halfLength,
      bx: r.x + tx * r.halfLength,
      by: r.y + ty * r.halfLength,
      tx,
      ty,
      nx,
      ny
    };
  }

  /**
   * Computes the mirror tangent angle that reflects light arriving from `fromPt`
   * directly toward `toPt` at position `mirrorPt`.
   */
  function idealMirrorAngle(fromPt, mirrorPt, toPt) {
    const vin = normalize(mirrorPt.x - fromPt.x, mirrorPt.y - fromPt.y);
    const vout = normalize(toPt.x - mirrorPt.x, toPt.y - mirrorPt.y);
    // Bisector normal points midway between (-vin) and vout
    const bx = vout.x - vin.x;
    const by = vout.y - vin.y;
    const n = normalize(bx, by);
    if (n.len < 1e-5) {
      return Math.atan2(vin.y, vin.x);
    }
    // Mirror tangent is perpendicular to normal
    return Math.atan2(n.x, -n.y);
  }

  function closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const lenSq = sx * sx + sy * sy;
    if (lenSq < 1e-8) return { x: x1, y: y1, dist: Math.hypot(px - x1, py - y1) };
    const t = clamp(((px - x1) * sx + (py - y1) * sy) / lenSq, 0, 1);
    const cx = x1 + sx * t;
    const cy = y1 + sy * t;
    return { x: cx, y: cy, dist: Math.hypot(px - cx, py - cy) };
  }

  function pointInPolygon(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y;
      const xj = poly[j].x, yj = poly[j].y;
      const intersect =
        yi > py !== yj > py &&
        px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-10) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function resolveCircleAgainstPolygons(circle, polygons) {
    for (let iter = 0; iter < 3; iter++) {
      for (let p = 0; p < polygons.length; p++) {
        const poly = polygons[p];
        const inside = pointInPolygon(circle.x, circle.y, poly);
        let bestDist = Infinity;
        let bestCx = circle.x;
        let bestCy = circle.y;

        for (let i = 0; i < poly.length; i++) {
          const a = poly[i];
          const b = poly[(i + 1) % poly.length];
          const cp = closestPointOnSegment(circle.x, circle.y, a.x, a.y, b.x, b.y);
          if (cp.dist < bestDist) {
            bestDist = cp.dist;
            bestCx = cp.x;
            bestCy = cp.y;
          }
        }

        if (inside) {
          const n = normalize(bestCx - circle.x, bestCy - circle.y);
          circle.x = bestCx + n.x * (circle.radius + 1);
          circle.y = bestCy + n.y * (circle.radius + 1);
        } else if (bestDist < circle.radius) {
          const n = normalize(circle.x - bestCx, circle.y - bestCy);
          const push = circle.radius - bestDist;
          circle.x += n.x * push;
          circle.y += n.y * push;
        }
      }
    }
  }

  function getEmitterOrigin(rig) {
    const barrelDist = 36;
    return {
      x: rig.x + Math.cos(rig.aimAngle) * barrelDist,
      y: rig.y - 4 + Math.sin(rig.aimAngle) * barrelDist
    };
  }

  function traceSolarBeam(state, maxBounces) {
    const limit = maxBounces || 8;
    const rig = state.rig;
    const start = getEmitterOrigin(rig);
    const receivers =
      state.receivers && state.receivers.length ? state.receivers : [state.receiver];

    const segments = [];
    const reflectorsHit = new Set();
    const receiverHits = {};
    const receiverChains = {};
    const coordinatedReflectors = new Set();
    let totalDistance = 0;
    let bounceCount = 0;
    let maxSegments = 32;
    let blockedByObstacle = false;

    const WATER_ABSORPTION = 0.00028; // Balanced for expansive 1920×1080 final trench
    const DIVERGENCE_RATE = 0.013;

    // Queue supports branching beams when a ray strikes a dichroic beam-splitter reflector
    const queue = [
      {
        ox: start.x,
        oy: start.y,
        dx: Math.cos(rig.aimAngle),
        dy: Math.sin(rig.aimAngle),
        bounceIndex: 0,
        strength: 1.0,
        beamHalfWidth: 4.5,
        lastReflectorId: null,
        branchKind: 'primary', // 'primary' | 'reflected' | 'transmitted'
        chainPath: ['RIG']
      }
    ];

    while (queue.length > 0 && segments.length < maxSegments) {
      const ray = queue.shift();
      if (ray.bounceIndex > limit || ray.strength < 0.14) continue;

      let ox = ray.ox;
      let oy = ray.oy;
      let dx = ray.dx;
      let dy = ray.dy;

      let nearest = null;
      let hitKind = 'void';
      let hitReflector = null;
      let hitReceiver = null;

      // Check reflectors (double-sided optical quartz or dichroic beam-splitter)
      for (let i = 0; i < state.reflectors.length; i++) {
        const refl = state.reflectors[i];
        if (refl.id === ray.lastReflectorId) continue;
        const g = computeMirrorGeometry(refl);
        const hit = raySegmentIntersect(ox, oy, dx, dy, g.ax, g.ay, g.bx, g.by);
        if (hit && (!nearest || hit.t < nearest.t)) {
          nearest = hit;
          hitKind = 'reflector';
          hitReflector = refl;
          hitReceiver = null;
        }
      }

      // Check all solar receivers in the trench
      for (let rIdx = 0; rIdx < receivers.length; rIdx++) {
        const rec = receivers[rIdx];
        const recHit = rayCircleIntersect(ox, oy, dx, dy, rec.x, rec.y, rec.hitRadius);
        if (recHit && (!nearest || recHit.t < nearest.t)) {
          nearest = recHit;
          hitKind = 'receiver';
          hitReflector = null;
          hitReceiver = rec;
        }
      }

      // Check moving underwater obstacles (opaque iron ballast shutters)
      const obstacles = state.movingObstacles || [];
      for (let oi = 0; oi < obstacles.length; oi++) {
        const ob = obstacles[oi];
        const hw = ob.w * 0.5;
        const hh = ob.h * 0.5;
        const ox1 = ob.x - hw, oy1 = ob.y - hh;
        const ox2 = ob.x + hw, oy2 = ob.y + hh;
        const edges = [
          [ox1, oy1, ox2, oy1],
          [ox2, oy1, ox2, oy2],
          [ox2, oy2, ox1, oy2],
          [ox1, oy2, ox1, oy1]
        ];
        for (let ei = 0; ei < 4; ei++) {
          const e = edges[ei];
          const hit = raySegmentIntersect(ox, oy, dx, dy, e[0], e[1], e[2], e[3]);
          if (hit && (!nearest || hit.t < nearest.t)) {
            nearest = hit;
            hitKind = 'obstacle';
            hitReflector = null;
            hitReceiver = null;
          }
        }
      }

      // Check trench rock walls, floors, arches & suspended platforms
      const polys = state.colliders;
      for (let p = 0; p < polys.length; p++) {
        const poly = polys[p];
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i];
          const b = poly[(i + 1) % poly.length];
          const hit = raySegmentIntersect(ox, oy, dx, dy, a.x, a.y, b.x, b.y);
          if (hit && (!nearest || hit.t < nearest.t)) {
            nearest = hit;
            hitKind = 'rock';
            hitReflector = null;
            hitReceiver = null;
          }
        }
      }

      if (!nearest) {
        const voidLen = 2200;
        const ex = ox + dx * voidLen;
        const ey = oy + dy * voidLen;
        const endStrength = Math.max(0.08, ray.strength * Math.exp(-voidLen * WATER_ABSORPTION));
        const endWidth = Math.min(34, ray.beamHalfWidth + voidLen * DIVERGENCE_RATE);
        segments.push({
          x1: ox,
          y1: oy,
          x2: ex,
          y2: ey,
          dx,
          dy,
          nx: -dx,
          ny: -dy,
          length: voidLen,
          bounceIndex: ray.bounceIndex,
          branchKind: ray.branchKind,
          hitKind: 'void',
          reflectorId: null,
          receiverId: null,
          startStrength: ray.strength,
          endStrength,
          strength: (ray.strength + endStrength) * 0.5,
          startWidth: ray.beamHalfWidth,
          endWidth,
          incidenceRad: 0,
          incidenceDeg: 0,
          mirrorAngle: null,
          inDirX: dx,
          inDirY: dy,
          outDirX: dx,
          outDirY: dy
        });
        continue;
      }

      const segLen = nearest.t;
      totalDistance += segLen;
      const endStrength = Math.max(0.26, ray.strength * Math.exp(-segLen * WATER_ABSORPTION));
      const endWidth = Math.min(26, ray.beamHalfWidth + segLen * DIVERGENCE_RATE);
      const cosInc = clamp(-(dx * nearest.nx + dy * nearest.ny), 0, 1);
      const incidenceRad = Math.acos(cosInc);

      const seg = {
        x1: ox,
        y1: oy,
        x2: nearest.x,
        y2: nearest.y,
        dx,
        dy,
        nx: nearest.nx,
        ny: nearest.ny,
        length: segLen,
        bounceIndex: ray.bounceIndex,
        branchKind: ray.branchKind,
        hitKind,
        reflectorId: hitReflector ? hitReflector.id : null,
        receiverId: hitReceiver ? hitReceiver.id : null,
        isSplitterHit: Boolean(hitReflector && hitReflector.splitter),
        startStrength: ray.strength,
        endStrength,
        strength: (ray.strength + endStrength) * 0.5,
        startWidth: ray.beamHalfWidth,
        endWidth,
        incidenceRad,
        incidenceDeg: (incidenceRad * 180) / Math.PI,
        mirrorAngle: hitReflector ? hitReflector.angle : null,
        inDirX: dx,
        inDirY: dy,
        outDirX: dx,
        outDirY: dy
      };

      if (hitKind === 'reflector') {
        reflectorsHit.add(hitReflector.id);
        const reflDir = reflectVector(dx, dy, nearest.nx, nearest.ny);
        seg.outDirX = reflDir.x;
        seg.outDirY = reflDir.y;
        segments.push(seg);

        const nextBounce = ray.bounceIndex + 1;
        bounceCount = Math.max(bounceCount, nextBounce);
        const nextChain = ray.chainPath.concat(hitReflector.id);

        const grazing = Math.pow(1 - cosInc, 3);
        const reflectance = clamp(0.91 + 0.06 * grazing, 0.88, 0.97);
        const nextWidth = clamp(endWidth * 0.62, 4.0, 9.5);

        if (hitReflector.splitter) {
          // Half-silvered dichroic splitter sends ~68% strength reflected AND ~68% transmitted
          // (slightly boosted so both underwater branches read crisply and charge evenly!)
          const splitStrength = Math.max(0.42, endStrength * 0.72);
          queue.push({
            ox: nearest.x + reflDir.x * 1.4,
            oy: nearest.y + reflDir.y * 1.4,
            dx: reflDir.x,
            dy: reflDir.y,
            bounceIndex: nextBounce,
            strength: splitStrength,
            beamHalfWidth: nextWidth,
            lastReflectorId: hitReflector.id,
            branchKind: 'reflected',
            chainPath: nextChain
          });
          queue.push({
            ox: nearest.x + dx * 2.2,
            oy: nearest.y + dy * 2.2,
            dx,
            dy,
            bounceIndex: nextBounce,
            strength: splitStrength,
            beamHalfWidth: nextWidth * 0.96,
            lastReflectorId: hitReflector.id,
            branchKind: 'transmitted',
            chainPath: nextChain
          });
        } else {
          queue.push({
            ox: nearest.x + reflDir.x * 1.2,
            oy: nearest.y + reflDir.y * 1.2,
            dx: reflDir.x,
            dy: reflDir.y,
            bounceIndex: nextBounce,
            strength: Math.max(0.45, endStrength * reflectance),
            beamHalfWidth: nextWidth,
            lastReflectorId: hitReflector.id,
            branchKind: ray.branchKind === 'transmitted' ? 'transmitted' : 'reflected',
            chainPath: nextChain
          });
        }
      } else if (hitKind === 'receiver') {
        segments.push(seg);
        const rid = hitReceiver.id || 'S1';
        const fullChain = ray.chainPath.concat(rid);
        for (let ci = 1; ci < ray.chainPath.length; ci++) {
          coordinatedReflectors.add(ray.chainPath[ci]);
        }
        const prev = receiverHits[rid];
        if (!prev || endStrength > prev.flux) {
          receiverHits[rid] = {
            id: rid,
            x: nearest.x,
            y: nearest.y,
            nx: nearest.nx,
            ny: nearest.ny,
            bounces: ray.bounceIndex,
            flux: endStrength,
            chainPath: fullChain
          };
          receiverChains[rid] = fullChain;
        }
      } else {
        if (hitKind === 'obstacle') blockedByObstacle = true;
        segments.push(seg);
      }
    }

    const hitKeys = Object.keys(receiverHits);
    const receiversHitCount = hitKeys.length;
    const allReceiversHit = receiversHitCount >= receivers.length;
    const primaryHit = receiverHits[receivers[0].id || 'S1'] || (hitKeys.length ? receiverHits[hitKeys[0]] : null);
    let totalFlux = 0;
    for (let i = 0; i < hitKeys.length; i++) {
      totalFlux += receiverHits[hitKeys[i]].flux;
    }

    return {
      segments,
      hitsReceiver: receiversHitCount > 0,
      allReceiversHit,
      receiversHitCount,
      receiverHits,
      receiverHit: primaryHit,
      bounceCount,
      reflectorsHit,
      coordinatedReflectors,
      coordinatedCount: coordinatedReflectors.size,
      receiverChains,
      blockedByObstacle,
      totalDistance,
      deliveredFlux: hitKeys.length ? totalFlux / hitKeys.length : 0
    };
  }

  N.WORLD_W = WORLD_W;
  N.WORLD_H = WORLD_H;
  N.Geometry = {
    clamp,
    lerp,
    normalize,
    wrapAngle,
    lerpAngle,
    raySegmentIntersect,
    rayCircleIntersect,
    reflectVector,
    computeMirrorGeometry,
    idealMirrorAngle,
    closestPointOnSegment,
    pointInPolygon,
    resolveCircleAgainstPolygons,
    getEmitterOrigin,
    traceSolarBeam
  };
})(window);
