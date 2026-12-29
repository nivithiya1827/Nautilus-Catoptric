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
    let ox = start.x;
    let oy = start.y;
    let dx = Math.cos(rig.aimAngle);
    let dy = Math.sin(rig.aimAngle);

    const segments = [];
    const reflectorsHit = new Set();
    let lastReflectorId = null;
    let hitsReceiver = false;
    let receiverHit = null;
    let bounceCount = 0;
    let strength = 1.0;
    let totalDistance = 0;
    let beamHalfWidth = 4.5;
    const WATER_ABSORPTION = 0.00038; // Subtle underwater Beer-Lambert attenuation
    const DIVERGENCE_RATE = 0.014;    // Gentle volumetric shaft expansion through water

    for (let step = 0; step <= limit; step++) {
      let nearest = null;
      let hitKind = 'void';
      let hitReflector = null;

      // Check reflectors (double-sided optical quartz)
      for (let i = 0; i < state.reflectors.length; i++) {
        const refl = state.reflectors[i];
        if (refl.id === lastReflectorId) continue;
        const g = computeMirrorGeometry(refl);
        const hit = raySegmentIntersect(ox, oy, dx, dy, g.ax, g.ay, g.bx, g.by);
        if (hit && (!nearest || hit.t < nearest.t)) {
          nearest = hit;
          hitKind = 'reflector';
          hitReflector = refl;
        }
      }

      // Check solar receiver dome
      const rec = state.receiver;
      const recHit = rayCircleIntersect(ox, oy, dx, dy, rec.x, rec.y, rec.hitRadius);
      if (recHit && (!nearest || recHit.t < nearest.t)) {
        nearest = recHit;
        hitKind = 'receiver';
        hitReflector = null;
      }

      // Check trench rock colliders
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
          }
        }
      }

      if (!nearest) {
        // Extend beam far out into open abyss
        const voidLen = 1800;
        const ex = ox + dx * voidLen;
        const ey = oy + dy * voidLen;
        const endStrength = Math.max(0.08, strength * Math.exp(-voidLen * WATER_ABSORPTION));
        const endWidth = Math.min(34, beamHalfWidth + voidLen * DIVERGENCE_RATE);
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
          bounceIndex: bounceCount,
          hitKind: 'void',
          reflectorId: null,
          startStrength: strength,
          endStrength,
          strength: (strength + endStrength) * 0.5,
          startWidth: beamHalfWidth,
          endWidth,
          incidenceRad: 0,
          mirrorAngle: null,
          inDirX: dx,
          inDirY: dy,
          outDirX: dx,
          outDirY: dy
        });
        break;
      }

      const segLen = nearest.t;
      totalDistance += segLen;
      const endStrength = Math.max(0.28, strength * Math.exp(-segLen * WATER_ABSORPTION));
      const endWidth = Math.min(26, beamHalfWidth + segLen * DIVERGENCE_RATE);

      // Exact angle of incidence between reversed incoming ray and surface normal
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
        bounceIndex: bounceCount,
        hitKind,
        reflectorId: hitReflector ? hitReflector.id : null,
        startStrength: strength,
        endStrength,
        strength: (strength + endStrength) * 0.5,
        startWidth: beamHalfWidth,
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
        bounceCount += 1;
        reflectorsHit.add(hitReflector.id);
        const reflDir = reflectVector(dx, dy, nearest.nx, nearest.ny);
        seg.outDirX = reflDir.x;
        seg.outDirY = reflDir.y;
        segments.push(seg);

        // Schlick-inspired Fresnel bonus: shallow grazing bounces keep slightly more energy
        const grazing = Math.pow(1 - cosInc, 3);
        const reflectance = clamp(0.91 + 0.06 * grazing, 0.88, 0.97);
        ox = nearest.x + reflDir.x * 1.2;
        oy = nearest.y + reflDir.y * 1.2;
        dx = reflDir.x;
        dy = reflDir.y;
        lastReflectorId = hitReflector.id;
        strength = Math.max(0.45, endStrength * reflectance);
        // Quartz mirror slightly tightens the beam core after reflection
        beamHalfWidth = clamp(endWidth * 0.62, 4.0, 9.5);
      } else if (hitKind === 'receiver') {
        segments.push(seg);
        hitsReceiver = true;
        receiverHit = {
          x: nearest.x,
          y: nearest.y,
          nx: nearest.nx,
          ny: nearest.ny,
          bounces: bounceCount,
          flux: endStrength
        };
        break;
      } else {
        segments.push(seg);
        // Stopped by basalt wall / rock shelf
        break;
      }
    }

    return {
      segments,
      hitsReceiver,
      receiverHit,
      bounceCount,
      reflectorsHit,
      totalDistance,
      deliveredFlux: receiverHit ? receiverHit.flux : 0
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
