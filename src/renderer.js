(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;
  const W = N.WORLD_W;
  const H = N.WORLD_H;

  function tracePolygon(ctx, pts) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  }

  function drawAbyssBackdrop(ctx, t, worldW, worldH) {
    const ww = worldW || W;
    const wh = worldH || H;
    // Deep oceanic vertical gradient extending well beyond logical world bounds
    const grad = ctx.createLinearGradient(0, -140, 0, wh + 180);
    grad.addColorStop(0.0, '#124b6b');
    grad.addColorStop(0.18, '#0c3652');
    grad.addColorStop(0.45, '#07223a');
    grad.addColorStop(0.76, '#041426');
    grad.addColorStop(1.0, '#020812');
    ctx.fillStyle = grad;
    ctx.fillRect(-500, -300, ww + 1000, wh + 600);

    // Subtle sunlit canyon aperture halo above the trench
    const skyGlow = ctx.createRadialGradient(ww * 0.44, -90, 40, ww * 0.46, 90, ww * 0.56);
    skyGlow.addColorStop(0.0, 'rgba(130, 224, 245, 0.28)');
    skyGlow.addColorStop(0.35, 'rgba(48, 136, 172, 0.14)');
    skyGlow.addColorStop(1.0, 'rgba(6, 26, 46, 0)');
    ctx.fillStyle = skyGlow;
    ctx.fillRect(-500, -300, ww + 1000, wh + 600);

    // Animated caustic god-rays pouring down from surface opening
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rays = [
      { x: 200, w: 120, tilt: 95, spd: 0.45, a: 0.07 },
      { x: 370, w: 165, tilt: 135, spd: 0.34, a: 0.085 },
      { x: 585, w: 130, tilt: 110, spd: 0.52, a: 0.06 },
      { x: 820, w: 150, tilt: 145, spd: 0.39, a: 0.055 },
      { x: 1020, w: 95, tilt: 120, spd: 0.48, a: 0.04 }
    ];
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      const sway = Math.sin(t * r.spd + i * 1.9) * 28;
      const topX = r.x + sway;
      const g = ctx.createLinearGradient(topX, -120, topX + r.tilt, H * 0.85);
      g.addColorStop(0, 'rgba(128, 228, 245, ' + (r.a * 1.4) + ')');
      g.addColorStop(0.45, 'rgba(84, 192, 220, ' + r.a + ')');
      g.addColorStop(1, 'rgba(18, 60, 88, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(topX - r.w * 0.32, -130);
      ctx.lineTo(topX + r.w * 0.32, -130);
      ctx.lineTo(topX + r.tilt + r.w * 1.05, H + 40);
      ctx.lineTo(topX + r.tilt - r.w * 0.72, H + 40);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParallaxRidges(ctx, parallax) {
    for (let i = 0; i < parallax.length; i++) {
      const layer = parallax[i];
      tracePolygon(ctx, layer.points);
      ctx.fillStyle = layer.color;
      ctx.fill();

      // Delicate cool rim along ridge tops
      ctx.beginPath();
      ctx.moveTo(layer.points[0].x, layer.points[0].y);
      for (let j = 1; j < layer.points.length - 2; j++) {
        ctx.lineTo(layer.points[j].x, layer.points[j].y);
      }
      ctx.strokeStyle = i === 0 ? 'rgba(92, 178, 210, 0.14)' : 'rgba(66, 150, 184, 0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawNautilusSubmarine(ctx, state) {
    const sub = state.submarine;
    const t = state.time;
    const beacon = sub.beaconPower;

    ctx.save();
    ctx.translate(sub.x, sub.y);
    ctx.rotate(Math.sin(t * 0.38) * 0.018);
    ctx.scale(sub.scale, sub.scale);

    // Distant atmospheric sonar sweep cone from conning tower
    ctx.save();
    const sweep = -0.35 + Math.sin(t * 0.72) * 0.28;
    const coneGrad = ctx.createRadialGradient(34, -56, 8, 34, -56, 260);
    coneGrad.addColorStop(0, 'rgba(96, 232, 224, ' + (0.14 + beacon * 0.12) + ')');
    coneGrad.addColorStop(1, 'rgba(38, 160, 180, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(34, -56);
    ctx.arc(34, -56, 260, sweep - 0.16, sweep + 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Soft silhouette ambient glow behind submarine
    const hullHalo = ctx.createRadialGradient(0, 0, 40, 0, 0, 310);
    hullHalo.addColorStop(0, 'rgba(42, 128, 162, 0.18)');
    hullHalo.addColorStop(1, 'rgba(6, 24, 42, 0)');
    ctx.fillStyle = hullHalo;
    ctx.beginPath();
    ctx.ellipse(0, 0, 320, 118, 0, 0, Math.PI * 2);
    ctx.fill();

    // Forward headlamp cone cutting softly into left trench haze
    const lampGrad = ctx.createLinearGradient(-260, 6, -540, 26);
    lampGrad.addColorStop(0, 'rgba(255, 228, 152, 0.24)');
    lampGrad.addColorStop(0.55, 'rgba(232, 198, 122, 0.07)');
    lampGrad.addColorStop(1, 'rgba(232, 198, 122, 0)');
    ctx.fillStyle = lampGrad;
    ctx.beginPath();
    ctx.moveTo(-258, -4);
    ctx.lineTo(-540, -54);
    ctx.lineTo(-540, 92);
    ctx.lineTo(-258, 18);
    ctx.closePath();
    ctx.fill();

    // Tether cables drooping into the abyss behind the submarine
    ctx.strokeStyle = 'rgba(18, 46, 68, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-160, 36);
    ctx.quadraticCurveTo(-210, 118, -280, 190);
    ctx.moveTo(140, 38);
    ctx.quadraticCurveTo(188, 126, 250, 200);
    ctx.stroke();

    // Spinning stern propeller blades
    ctx.save();
    ctx.translate(274, 4);
    const bladeScale = Math.cos(sub.propPhase);
    ctx.fillStyle = '#4f402c';
    ctx.strokeStyle = 'rgba(238, 194, 112, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -14 * Math.abs(bladeScale) - 4, 4.5, 16 * Math.abs(bladeScale) + 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 14 * Math.abs(bladeScale) + 4, 4.5, 16 * Math.abs(bladeScale) + 6, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rear rudder & dorsal stabilizer fins
    ctx.fillStyle = '#0f283b';
    ctx.strokeStyle = 'rgba(128, 192, 214, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(185, -20);
    ctx.lineTo(246, -54);
    ctx.lineTo(254, -22);
    ctx.lineTo(242, 42);
    ctx.lineTo(192, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Conning tower (Nautilus-inspired stepped brass & iron sail)
    const towerGrad = ctx.createLinearGradient(0, -90, 0, -24);
    towerGrad.addColorStop(0, '#274d68');
    towerGrad.addColorStop(1, '#0f273a');
    ctx.fillStyle = towerGrad;
    ctx.beginPath();
    ctx.moveTo(-42, -28);
    ctx.lineTo(-22, -72);
    ctx.lineTo(56, -72);
    ctx.lineTo(86, -28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 166, 92, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Periscope mast & antenna spar
    ctx.strokeStyle = '#3c6178';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -72);
    ctx.lineTo(12, -104);
    ctx.lineTo(0, -104);
    ctx.moveTo(34, -72);
    ctx.lineTo(34, -92);
    ctx.stroke();

    // Conning tower beacon light (brightens dramatically when receiver charges!)
    const beaconR = 4.5 + beacon * 4;
    const beaconGlow = ctx.createRadialGradient(34, -94, 1, 34, -94, 24 + beacon * 28);
    beaconGlow.addColorStop(0, beacon > 0.4 ? 'rgba(46, 242, 194, 0.95)' : 'rgba(255, 210, 120, 0.85)');
    beaconGlow.addColorStop(1, 'rgba(46, 242, 194, 0)');
    ctx.fillStyle = beaconGlow;
    ctx.beginPath();
    ctx.arc(34, -94, 24 + beacon * 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = beacon > 0.4 ? '#9cffdf' : '#ffdfa0';
    ctx.beginPath();
    ctx.arc(34, -94, beaconR * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Main riveted submarine hull
    const hullGrad = ctx.createLinearGradient(0, -48, 0, 52);
    hullGrad.addColorStop(0.0, '#2a5673');
    hullGrad.addColorStop(0.28, '#173850');
    hullGrad.addColorStop(0.68, '#0c2234');
    hullGrad.addColorStop(1.0, '#071422');

    ctx.beginPath();
    ctx.moveTo(-268, 8);
    ctx.bezierCurveTo(-240, -34, -155, -46, -24, -44);
    ctx.bezierCurveTo(118, -42, 224, -28, 272, 4);
    ctx.bezierCurveTo(222, 34, 118, 48, -28, 48);
    ctx.bezierCurveTo(-155, 48, -238, 36, -268, 8);
    ctx.closePath();
    ctx.fillStyle = hullGrad;
    ctx.fill();

    // Dorsal rim highlight reflecting distant surface light
    ctx.beginPath();
    ctx.moveTo(-258, 3);
    ctx.bezierCurveTo(-232, -32, -150, -44, -24, -42);
    ctx.bezierCurveTo(116, -40, 218, -26, 266, 2);
    ctx.strokeStyle = 'rgba(138, 218, 238, 0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Signature Nautilus brass dorsal spine & serrated crest
    ctx.strokeStyle = 'rgba(208, 152, 74, 0.44)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-195, -28);
    ctx.lineTo(-42, -36);
    ctx.moveTo(86, -33);
    ctx.lineTo(188, -20);
    ctx.stroke();

    // Vertical hull plate seams & faint rivet ticks
    ctx.strokeStyle = 'rgba(5, 14, 24, 0.55)';
    ctx.lineWidth = 1.4;
    const seams = [-165, -92, -14, 62, 134, 198];
    for (let i = 0; i < seams.length; i++) {
      const sx = seams[i];
      ctx.beginPath();
      ctx.moveTo(sx, -38 + Math.abs(sx) * 0.06);
      ctx.lineTo(sx, 42 - Math.abs(sx) * 0.07);
      ctx.stroke();
    }

    // Horizontal brass belly band
    ctx.strokeStyle = 'rgba(206, 154, 78, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-244, 12);
    ctx.quadraticCurveTo(0, 22, 248, 8);
    ctx.stroke();

    // Forward brass prow ram & glowing glass bow eye
    ctx.fillStyle = '#c0873b';
    ctx.beginPath();
    ctx.moveTo(-278, 8);
    ctx.lineTo(-258, -1);
    ctx.lineTo(-258, 17);
    ctx.closePath();
    ctx.fill();

    // Row of warm glowing Nautilus brass portholes
    const portholes = [-142, -98, -54, -10, 34, 78, 122];
    for (let i = 0; i < portholes.length; i++) {
      const px = portholes[i];
      const py = -6 + Math.sin(i * 0.5) * 2;
      const flicker = 0.85 + 0.15 * Math.sin(t * 2.1 + i * 1.4);
      const isMain = i === 2 || i === 3;
      const r = isMain ? 10 : 7;

      const pg = ctx.createRadialGradient(px, py, 1, px, py, r * 3.1);
      if (beacon > 0.55) {
        pg.addColorStop(0, 'rgba(130, 255, 222, ' + (0.72 * flicker) + ')');
        pg.addColorStop(0.5, 'rgba(46, 242, 194, ' + (0.24 * flicker) + ')');
        pg.addColorStop(1, 'rgba(46, 242, 194, 0)');
      } else {
        pg.addColorStop(0, 'rgba(255, 214, 132, ' + (0.68 * flicker) + ')');
        pg.addColorStop(0.5, 'rgba(222, 146, 56, ' + (0.22 * flicker) + ')');
        pg.addColorStop(1, 'rgba(222, 146, 56, 0)');
      }
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, r * 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = beacon > 0.55 ? '#b9ffea' : '#ffe1a1';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9c6e30';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Main arched bridge viewport on conning tower
    ctx.fillStyle = beacon > 0.55 ? 'rgba(150, 255, 228, 0.85)' : 'rgba(255, 218, 138, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-14, -60, 48, 11, 5);
    ctx.fill();
    ctx.strokeStyle = '#a47533';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Forward hydroplane diving vane
    ctx.fillStyle = '#18364a';
    ctx.beginPath();
    ctx.moveTo(-194, 16);
    ctx.lineTo(-150, 12);
    ctx.lineTo(-138, 22);
    ctx.lineTo(-190, 24);
    ctx.closePath();
    ctx.fill();

    // Subtle atmospheric water tint strictly along hull contour (no rectangular seam)
    ctx.beginPath();
    ctx.moveTo(-268, 8);
    ctx.bezierCurveTo(-240, -34, -155, -46, -24, -44);
    ctx.bezierCurveTo(118, -42, 224, -28, 272, 4);
    ctx.bezierCurveTo(222, 34, 118, 48, -28, 48);
    ctx.bezierCurveTo(-155, 48, -238, 36, -268, 8);
    ctx.closePath();
    ctx.fillStyle = 'rgba(10, 42, 66, 0.18)';
    ctx.fill();

    ctx.restore();
  }

  function drawVentsAndPlumes(ctx, state) {
    const t = state.time;
    for (let i = 0; i < state.vents.length; i++) {
      const v = state.vents[i];
      // Chimney silhouette
      ctx.save();
      ctx.fillStyle = '#0c1f2e';
      ctx.beginPath();
      ctx.moveTo(v.x - v.radius * 1.6, v.y + 42);
      ctx.lineTo(v.x - v.radius * 0.85, v.y);
      ctx.lineTo(v.x + v.radius * 0.85, v.y);
      ctx.lineTo(v.x + v.radius * 1.5, v.y + 42);
      ctx.closePath();
      ctx.fill();

      // Subtle warm mineral glow at vent mouth
      const glow = ctx.createRadialGradient(v.x, v.y, 1, v.x, v.y, 26);
      glow.addColorStop(0, 'rgba(244, 148, 66, 0.34)');
      glow.addColorStop(1, 'rgba(244, 148, 66, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(v.x, v.y, 26, 0, Math.PI * 2);
      ctx.fill();

      // Soft rising smoke/mineral puffs
      for (let p = 0; p < 5; p++) {
        const life = ((t * 0.24 + p * 0.2 + v.phase) % 1);
        const py = v.y - life * 115;
        const px = v.x + Math.sin(life * 5.2 + v.phase + p) * (8 + life * 14);
        const pr = 7 + life * 24;
        ctx.fillStyle = 'rgba(24, 58, 76, ' + ((1 - life) * 0.22) + ')';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawKelp(ctx, kelp, t) {
    ctx.save();
    for (let i = 0; i < kelp.length; i++) {
      const k = kelp[i];
      const segLen = k.height / k.segments;
      let px = k.x;
      let py = k.y;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let s = 1; s <= k.segments; s++) {
        const ratio = s / k.segments;
        const sway = Math.sin(t * 1.15 + k.phase + s * 0.65) * (6 + ratio * 18);
        const nx = k.x + sway;
        const ny = k.y - s * segLen;
        ctx.quadraticCurveTo(px, (py + ny) * 0.5, nx, ny);
        px = nx;
        py = ny;
      }
      ctx.strokeStyle = k.hue;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Tiny bioluminescent tip frond
      const tipGlow = 0.28 + 0.2 * Math.sin(t * 1.8 + k.phase);
      ctx.fillStyle = 'rgba(56, 232, 206, ' + tipGlow + ')';
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTrenchRocks(ctx, state) {
    const floorLen = state.trench.floorRidge.length;
    const polys = [
      { pts: state.trench.floorRidge, rimStart: 1, rimEnd: floorLen - 2 },
      { pts: state.trench.leftWall, rimStart: 1, rimEnd: 8 },
      { pts: state.trench.rightWall, rimStart: 3, rimEnd: 9 }
    ];
    if (state.trench.extraPolys && state.trench.extraPolys.length) {
      for (let e = 0; e < state.trench.extraPolys.length; e++) {
        const ep = state.trench.extraPolys[e];
        polys.push({ pts: ep, rimStart: 1, rimEnd: ep.length - 1 });
      }
    }

    for (let i = 0; i < polys.length; i++) {
      const item = polys[i];
      tracePolygon(ctx, item.pts);

      const rockGrad = ctx.createLinearGradient(0, 120, 0, H + 60);
      rockGrad.addColorStop(0, '#0f293c');
      rockGrad.addColorStop(0.55, '#081826');
      rockGrad.addColorStop(1, '#040b14');
      ctx.fillStyle = rockGrad;
      ctx.fill();

      // Faceted inner basalt highlights
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(90, 168, 198, 0.1)';
      ctx.lineWidth = 1.5;
      for (let x = -80; x < W + 120; x += 92) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - 36, H);
        ctx.stroke();
      }
      ctx.restore();

      // Cool abyssal top/inner edge rim light
      ctx.beginPath();
      ctx.moveTo(item.pts[item.rimStart].x, item.pts[item.rimStart].y);
      for (let j = item.rimStart + 1; j <= item.rimEnd; j++) {
        ctx.lineTo(item.pts[j].x, item.pts[j].y);
      }
      ctx.strokeStyle = 'rgba(116, 196, 224, 0.28)';
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    // Subtle sunken salvage rib & anchor on left trench shelf for storytelling
    ctx.save();
    ctx.strokeStyle = 'rgba(54, 72, 82, 0.68)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(278, 608);
    ctx.quadraticCurveTo(270, 566, 294, 542);
    ctx.moveTo(298, 610);
    ctx.quadraticCurveTo(294, 578, 314, 560);
    ctx.stroke();

    // Sunken brass ship anchor silhouette near central reef
    ctx.strokeStyle = 'rgba(130, 96, 52, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(548, 502);
    ctx.lineTo(548, 539);
    ctx.moveTo(537, 514);
    ctx.lineTo(559, 514);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(548, 526, 13, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(548, 498, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Power conduit snaking from Solar Receiver pedestal across the central basalt ridge
    const cPts = state.conduit;
    const power = Math.max(state.receiver.charge, state.receiver.completed ? 1 : 0);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cPts[0].x, cPts[0].y);
    for (let i = 1; i < cPts.length; i++) {
      ctx.lineTo(cPts[i].x, cPts[i].y);
    }
    ctx.strokeStyle = '#1b2c38';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    if (power > 0.01) {
      ctx.strokeStyle = 'rgba(46, 242, 194, ' + (0.28 + power * 0.65) + ')';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#2ef2c2';
      ctx.shadowBlur = 12 * power;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -state.time * 42 * (0.4 + power);
      ctx.stroke();
    }
    ctx.restore();

    // Small sunken trench beacon bollards along the conduit
    const lamps = [cPts[3], cPts[6], cPts[9]];
    for (let i = 0; i < lamps.length; i++) {
      const lp = lamps[i];
      ctx.save();
      ctx.fillStyle = '#3c3024';
      ctx.fillRect(lp.x - 4, lp.y - 12, 8, 12);
      const on = power > (i + 1) * 0.26;
      const col = on ? '46, 242, 194' : '120, 160, 180';
      const lg = ctx.createRadialGradient(lp.x, lp.y - 12, 1, lp.x, lp.y - 12, on ? 28 : 10);
      lg.addColorStop(0, 'rgba(' + col + ', ' + (on ? 0.85 : 0.22) + ')');
      lg.addColorStop(1, 'rgba(' + col + ', 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 12, on ? 28 : 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = on ? '#b4ffea' : '#4f6d7e';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y - 12, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle brass reflector pad markers on expanded multi-platform levels
    if (state.reflectorPads && state.reflectorPads.length) {
      for (let i = 0; i < state.reflectorPads.length; i++) {
        const pad = state.reflectorPads[i];
        ctx.save();
        ctx.fillStyle = '#2d2318';
        ctx.strokeStyle = 'rgba(242, 199, 119, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(pad.x - 24, pad.y - 6, 48, 10, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(124, 244, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(pad.x, pad.y - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 9px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(242, 199, 119, 0.72)';
        ctx.fillText(pad.label, pad.x, pad.y + 16);
        ctx.restore();
      }
    }
  }

  function drawReflectorTethers(ctx, state) {
    ctx.save();
    for (let i = 0; i < state.reflectors.length; i++) {
      const r = state.reflectors[i];
      // Faint stabilizing anchor cable from mirror gimbal down to trench floor
      ctx.strokeStyle = 'rgba(130, 164, 182, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(r.x, r.y + 18);
      const midX = (r.x + r.anchorX) * 0.5 + Math.sin(state.time * 1.1 + i) * 7;
      const midY = (r.y + r.anchorY) * 0.5 + 16;
      ctx.quadraticCurveTo(midX, midY, r.anchorX, r.anchorY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Anchor weight ring on floor
      ctx.fillStyle = '#403425';
      ctx.strokeStyle = 'rgba(210, 160, 82, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(r.anchorX, r.anchorY, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTaperedQuad(ctx, x1, y1, x2, y2, px, py, hw1, hw2, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x1 + px * hw1, y1 + py * hw1);
    ctx.lineTo(x2 + px * hw2, y2 + py * hw2);
    ctx.lineTo(x2 - px * hw2, y2 - py * hw2);
    ctx.lineTo(x1 - px * hw1, y1 - py * hw1);
    ctx.closePath();
    ctx.fill();
  }

  function drawSolarBeams(ctx, state) {
    const beam = state.beam;
    if (!beam || !beam.segments.length) return;
    const t = state.time;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';

    for (let i = 0; i < beam.segments.length; i++) {
      const s = beam.segments[i];
      const len = s.length || Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
      const dirX = s.dx !== undefined ? s.dx : (s.x2 - s.x1) / Math.max(len, 1);
      const dirY = s.dy !== undefined ? s.dy : (s.y2 - s.y1) / Math.max(len, 1);
      const perpX = -dirY;
      const perpY = dirX;

      const bounced = s.bounceIndex > 0;
      const energized =
        s.hitKind === 'receiver' || (beam.hitsReceiver && i === beam.segments.length - 1);
      const shimmer = 0.93 + 0.07 * Math.sin(t * 7.2 + i * 1.9);
      const s0 = (s.startStrength !== undefined ? s.startStrength : s.strength) * shimmer;
      const s1 = (s.endStrength !== undefined ? s.endStrength : s.strength) * shimmer;
      const hw0 = s.startWidth || 4.8;
      const hw1 = s.endWidth || 9.5;

      // Color palette shifts realistically as sunlight reflects off quartz mirrors
      // and converges into the bioluminescent Solar Receiver
      const haloRGB = energized
        ? '46, 242, 194'
        : s.branchKind === 'transmitted'
          ? '255, 214, 118'
          : bounced
            ? '120, 228, 255'
            : '255, 206, 108';
      const jacketRGB = energized
        ? '138, 255, 226'
        : s.branchKind === 'transmitted'
          ? '255, 240, 178'
          : bounced
            ? '216, 246, 255'
            : '255, 234, 152';

      // 1. Wide tapered volumetric water-scatter shaft (linear Beer-Lambert gradient)
      const scatterGrad = ctx.createLinearGradient(s.x1, s.y1, s.x2, s.y2);
      scatterGrad.addColorStop(0, 'rgba(' + haloRGB + ', ' + (0.20 * s0).toFixed(3) + ')');
      scatterGrad.addColorStop(0.55, 'rgba(' + haloRGB + ', ' + (0.12 * ((s0 + s1) * 0.5)).toFixed(3) + ')');
      scatterGrad.addColorStop(1, 'rgba(' + haloRGB + ', ' + (0.06 * s1).toFixed(3) + ')');
      drawTaperedQuad(ctx, s.x1, s.y1, s.x2, s.y2, perpX, perpY, hw0 * 5.2, hw1 * 3.8, scatterGrad);

      // 2. Subtle prismatic chromatic dispersion fringe on reflected rays
      if (bounced) {
        ctx.strokeStyle = 'rgba(255, 212, 134, ' + (0.16 * s0).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x1 + perpX * 4.2, s.y1 + perpY * 4.2);
        ctx.lineTo(s.x2 + perpX * 6.0, s.y2 + perpY * 6.0);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(96, 220, 255, ' + (0.20 * s0).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x1 - perpX * 4.2, s.y1 - perpY * 4.2);
        ctx.lineTo(s.x2 - perpX * 6.0, s.y2 - perpY * 6.0);
        ctx.stroke();
      }

      // 3. Tapered medium luminous beam jacket
      const jacketGrad = ctx.createLinearGradient(s.x1, s.y1, s.x2, s.y2);
      jacketGrad.addColorStop(0, 'rgba(' + jacketRGB + ', ' + (0.48 * s0).toFixed(3) + ')');
      jacketGrad.addColorStop(1, 'rgba(' + jacketRGB + ', ' + (0.24 * s1).toFixed(3) + ')');
      drawTaperedQuad(ctx, s.x1, s.y1, s.x2, s.y2, perpX, perpY, hw0 * 1.45, hw1 * 1.15, jacketGrad);

      // 4. Animated underwater caustic ripple ribbon flowing down the beam
      if (len > 40) {
        ctx.strokeStyle = 'rgba(255, 252, 226, ' + (0.22 * s0).toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const steps = Math.min(34, Math.max(8, Math.floor(len / 22)));
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const wave = Math.sin(u * len * 0.045 - t * 6.5 + i * 2.1) * (hw0 * 0.6 + u * 3.2);
          const wx = s.x1 + dirX * (u * len) + perpX * wave;
          const wy = s.y1 + dirY * (u * len) + perpY * wave;
          if (k === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // 5. Crisp incandescent sunlight core (attenuates softly with distance)
      const coreGrad = ctx.createLinearGradient(s.x1, s.y1, s.x2, s.y2);
      coreGrad.addColorStop(0, 'rgba(255, 254, 240, ' + Math.min(1, 0.98 * s0 + 0.05).toFixed(3) + ')');
      coreGrad.addColorStop(1, 'rgba(255, 252, 232, ' + Math.min(1, 0.88 * s1).toFixed(3) + ')');
      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = Math.max(1.8, (3.6 - i * 0.25) * ((s0 + s1) * 0.5));
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      // 6. Traveling photon motes streaming toward reflectors & receiver
      const count = Math.min(11, Math.max(2, Math.floor(len / 72)));
      const speed = energized ? 1.35 : 0.95;
      for (let m = 0; m < count; m++) {
        const u = ((t * speed + m / count + i * 0.29) % 1);
        const mx = s.x1 + dirX * (u * len);
        const my = s.y1 + dirY * (u * len);
        const moteR = 1.6 + (1 - u) * 1.4;
        ctx.fillStyle = energized
          ? 'rgba(196, 255, 240, ' + (0.9 * (1 - u * 0.25)).toFixed(3) + ')'
          : 'rgba(255, 250, 214, ' + (0.85 * (1 - u * 0.3)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(mx, my, moteR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Physically shaped impact flares & caustic splashes at every hit point
      if (s.hitKind !== 'void') {
        const hx = s.x2;
        const hy = s.y2;

        if (s.hitKind === 'reflector') {
          // Elliptical specular flash aligned flat along the quartz mirror plane
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(s.mirrorAngle || 0);
          const eGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 28);
          eGrad.addColorStop(0, 'rgba(255, 255, 248, 0.98)');
          eGrad.addColorStop(0.35, 'rgba(146, 244, 255, 0.65)');
          eGrad.addColorStop(1, 'rgba(120, 224, 255, 0)');
          ctx.fillStyle = eGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, 28, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Soft circular water scatter halo around mirror hit point
          const mHalo = ctx.createRadialGradient(hx, hy, 2, hx, hy, 40);
          mHalo.addColorStop(0, 'rgba(255, 252, 232, 0.72)');
          mHalo.addColorStop(0.4, 'rgba(124, 236, 255, 0.32)');
          mHalo.addColorStop(1, 'rgba(60, 190, 230, 0)');
          ctx.fillStyle = mHalo;
          ctx.beginPath();
          ctx.arc(hx, hy, 40, 0, Math.PI * 2);
          ctx.fill();

          // Anisotropic star glare spikes
          ctx.strokeStyle = 'rgba(255, 255, 248, 0.76)';
          ctx.lineWidth = 1.3;
          const sp = 14 + Math.sin(t * 11 + i) * 3;
          ctx.beginPath();
          ctx.moveTo(hx - sp, hy);
          ctx.lineTo(hx + sp, hy);
          ctx.moveTo(hx, hy - sp);
          ctx.lineTo(hx, hy + sp);
          ctx.moveTo(hx - sp * 0.52, hy - sp * 0.52);
          ctx.lineTo(hx + sp * 0.52, hy + sp * 0.52);
          ctx.moveTo(hx - sp * 0.52, hy + sp * 0.52);
          ctx.lineTo(hx + sp * 0.52, hy - sp * 0.52);
          ctx.stroke();

          // Law-of-reflection optical arc (θi = θr) when inspecting/tilting this mirror
          const isInspected =
            state.selectedId === s.reflectorId ||
            (state.hovered && state.hovered.id === s.reflectorId) ||
            (state.drag && state.drag.id === s.reflectorId);
          if (isInspected && s.incidenceDeg > 2) {
            const nAngle = Math.atan2(s.ny, s.nx);
            const inAngle = Math.atan2(-s.inDirY, -s.inDirX);
            const outAngle = Math.atan2(s.outDirY, s.outDirX);
            const arcR = 32;

            ctx.strokeStyle = 'rgba(130, 242, 255, 0.55)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(hx + s.nx * 44, hy + s.ny * 44);
            ctx.stroke();
            ctx.setLineDash([]);

            const dIn = G.wrapAngle(inAngle - nAngle);
            const dOut = G.wrapAngle(outAngle - nAngle);
            ctx.strokeStyle = 'rgba(255, 224, 140, 0.72)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(hx, hy, arcR, nAngle, nAngle + dIn, dIn < 0);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(116, 248, 255, 0.72)';
            ctx.beginPath();
            ctx.arc(hx, hy, arcR + 4, nAngle, nAngle + dOut, dOut < 0);
            ctx.stroke();

            ctx.font = '700 9px ui-monospace, Consolas, monospace';
            ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
            ctx.textAlign = 'center';
            ctx.fillText(
              '\u03B8=' + s.incidenceDeg.toFixed(0) + '\u00B0',
              hx + s.nx * 54,
              hy + s.ny * 54
            );
          }
        } else if (s.hitKind === 'receiver') {
          // Converging sunlit intake halo on the Solar Receiver dome
          const rFlare = 56 + Math.sin(t * 8) * 6;
          const rGrad = ctx.createRadialGradient(hx, hy, 3, hx, hy, rFlare);
          rGrad.addColorStop(0, 'rgba(255, 255, 244, 0.98)');
          rGrad.addColorStop(0.28, 'rgba(98, 255, 218, 0.72)');
          rGrad.addColorStop(0.65, 'rgba(46, 242, 194, 0.28)');
          rGrad.addColorStop(1, 'rgba(46, 242, 194, 0)');
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.arc(hx, hy, rFlare, 0, Math.PI * 2);
          ctx.fill();

          // Expanding energy intake ring pulling sunlight into the targeted receiver core
          const allRecs = state.receivers && state.receivers.length ? state.receivers : [state.receiver];
          const rec = allRecs.find(function (item) { return item.id === s.receiverId; }) || state.receiver;
          const ringPhase = (t * 1.4) % 1;
          ctx.strokeStyle = 'rgba(146, 255, 228, ' + ((1 - ringPhase) * 0.65).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(rec.x, rec.y, 18 + (1 - ringPhase) * 28, 0, Math.PI * 2);
          ctx.stroke();

          // Soft connecting beam straight into the center prism core
          ctx.strokeStyle = 'rgba(255, 255, 232, 0.85)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(rec.x, rec.y);
          ctx.stroke();
        } else {
          // Warm ambient caustic splash pool across the basalt rock wall / reef
          const rockAngle = Math.atan2(s.ny, s.nx) + Math.PI * 0.5;
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(rockAngle);
          const wGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
          wGrad.addColorStop(0, 'rgba(255, 242, 196, 0.86)');
          wGrad.addColorStop(0.32, 'rgba(255, 192, 92, 0.40)');
          wGrad.addColorStop(1, 'rgba(255, 160, 62, 0)');
          ctx.fillStyle = wGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, 44, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Shimmering caustic ripple ring on impact
          const rip = (t * 0.9 + i * 0.3) % 1;
          ctx.strokeStyle = 'rgba(255, 226, 152, ' + ((1 - rip) * 0.35).toFixed(3) + ')';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(hx, hy, 8 + rip * 26, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // 8. Reflected caustic spark particles flying from bounce points
    const sparks = state.lightSparks || [];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      ctx.fillStyle = 'rgba(' + sp.rgb + ', ' + sp.alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawReflector(ctx, state, r) {
    const isSelected = state.selectedId === r.id;
    const isHovered = state.hovered && state.hovered.id === r.id;
    const isHandleHovered = isHovered && state.hovered.type === 'handle';
    const isRotating = state.drag && state.drag.mode === 'rotate' && state.drag.id === r.id;
    const lit = r.hitGlow;

    ctx.save();
    ctx.translate(r.x, r.y);

    // Subtle brass protractor arc & tick marks when selected, hovered, or lit
    if (isSelected || isHovered || isRotating || lit > 0.2) {
      const arcAlpha = isSelected || isRotating ? 0.65 : isHovered ? 0.45 : lit * 0.28;
      ctx.strokeStyle = 'rgba(130, 232, 255, ' + (arcAlpha * 0.55) + ')';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        const inner = k % 6 === 0 ? r.handleDist - 7 : r.handleDist - 4;
        ctx.strokeStyle = 'rgba(242, 199, 119, ' + (arcAlpha * 0.65) + ')';
        ctx.lineWidth = k % 6 === 0 ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * r.handleDist, Math.sin(a) * r.handleDist);
        ctx.stroke();
      }
    }

    // Subtle pulsing beginner hint ring on the next reflector needing alignment
    const beamRefls = state.beam ? state.beam.reflectorsHit : null;
    const puzzleSolved = state.puzzle && state.puzzle.solved;
    const needsAttention =
      !puzzleSolved &&
      beamRefls &&
      ((r.id === 'R1' && !beamRefls.has('R1')) ||
        (r.id === 'R1' && beamRefls.has('R1') && !beamRefls.has('R2')) ||
        (r.id === 'R2' && beamRefls.has('R1') && beamRefls.has('R2') && !state.receivers[0].receiving) ||
        (r.id === 'R3' && beamRefls.has('R3') && state.receivers[1] && !state.receivers[1].receiving));

    if (needsAttention) {
      const hp = 0.35 + 0.35 * Math.sin(state.time * 4.2);
      ctx.strokeStyle = 'rgba(255, 224, 132, ' + hp.toFixed(3) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist + 11 + Math.sin(state.time * 4.2) * 3, -0.55, 0.55);
      ctx.stroke();

      // Tiny clockwise/chevron hint arrow right beside the golden rotation handle
      const ax = r.handleDist + 16;
      ctx.fillStyle = 'rgba(255, 228, 142, ' + (0.45 + hp * 0.55).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(ax, 10);
      ctx.lineTo(ax - 5, 2);
      ctx.lineTo(ax + 5, 2);
      ctx.closePath();
      ctx.fill();
    }

    // Dynamic hazard ring when reflector is threatened by a warning or crushing depth zone!
    if (r.hazardState === 'warn' || r.hazardState === 'crushing') {
      const isCrush = r.hazardState === 'crushing';
      const hp = 0.55 + 0.45 * Math.sin(state.time * (isCrush ? 11 : 5.5));
      ctx.strokeStyle = isCrush
        ? 'rgba(255, 92, 74, ' + hp.toFixed(3) + ')'
        : 'rgba(255, 198, 92, ' + (hp * 0.85).toFixed(3) + ')';
      ctx.lineWidth = isCrush ? 2.8 : 2.0;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 9px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isCrush ? '#ff9684' : '#ffd888';
      ctx.fillText(isCrush ? 'MOVE!' : 'DANGER', 0, r.handleDist + 28);
    }

    // Coordinated-chain emerald ring when this reflector actively feeds a receiver!
    const isCoordinated = Boolean(
      state.beam && state.beam.coordinatedReflectors && state.beam.coordinatedReflectors.has(r.id)
    );
    if (isCoordinated) {
      ctx.strokeStyle = 'rgba(46, 242, 194, ' + (0.42 + 0.22 * Math.sin(state.time * 4.5)).toFixed(3) + ')';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Precision angle-lock brace ring when player locks this reflector in place
    if (r.locked) {
      ctx.strokeStyle = 'rgba(242, 199, 119, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist + 11, -0.35, 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r.handleDist + 11, Math.PI - 0.35, Math.PI + 0.35);
      ctx.stroke();
    }

    // Backlight halo when energized by beam
    if (lit > 0.05) {
      const hg = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
      hg.addColorStop(0, 'rgba(146, 246, 255, ' + (lit * 0.34) + ')');
      hg.addColorStop(1, 'rgba(40, 180, 220, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faint reflective normal guide ticks when actively tilting or selected
    if (isSelected || isRotating) {
      const nAlpha = isRotating ? 0.62 : 0.34;
      ctx.save();
      ctx.rotate(r.angle);
      ctx.strokeStyle = 'rgba(130, 232, 255, ' + nAlpha + ')';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, -34);
      ctx.moveTo(0, 14);
      ctx.lineTo(0, 34);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Subtle stabilizer thruster glow when moving reflector via keyboard
    const rThrust = Math.hypot(r.thrustDirX || 0, r.thrustDirY || 0);
    if (rThrust > 0.1) {
      const tg = ctx.createRadialGradient(
        -r.thrustDirX * 16, -r.thrustDirY * 16, 2,
        -r.thrustDirX * 26, -r.thrustDirY * 26, 24
      );
      tg.addColorStop(0, 'rgba(124, 244, 255, 0.52)');
      tg.addColorStop(1, 'rgba(40, 180, 220, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(-r.thrustDirX * 22, -r.thrustDirY * 22, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rotate local frame to exact optical mirror tangent so beam stays pixel-accurate
    ctx.rotate(r.angle);

    // Outer articulated brass frame housing
    const hl = r.halfLength;
    ctx.fillStyle = '#332518';
    ctx.strokeStyle = isSelected ? '#ffe09c' : '#c98e3d';
    ctx.lineWidth = isSelected ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.roundRect(-hl - 6, -9, (hl + 6) * 2, 18, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing optical quartz mirror bar (double-sided, or gold/cyan dichroic splitter!)
    const mirrorGrad = ctx.createLinearGradient(0, -6, 0, 6);
    if (r.splitter) {
      mirrorGrad.addColorStop(0.0, lit > 0.1 ? '#fff1c2' : '#f2c777');
      mirrorGrad.addColorStop(0.5, lit > 0.1 ? '#9efaff' : '#58cce6');
      mirrorGrad.addColorStop(1.0, lit > 0.1 ? '#e2fcff' : '#9ee8f5');
    } else {
      mirrorGrad.addColorStop(0.0, lit > 0.1 ? '#d8fbff' : '#9ee8f5');
      mirrorGrad.addColorStop(0.5, lit > 0.1 ? '#7ef0ff' : '#4a98b0');
      mirrorGrad.addColorStop(1.0, lit > 0.1 ? '#e2fcff' : '#9ee8f5');
    }
    ctx.fillStyle = mirrorGrad;
    ctx.beginPath();
    ctx.roundRect(-hl, -4.5, hl * 2, 9, 4);
    ctx.fill();

    // Central brass gimbal pivot ring
    ctx.fillStyle = '#996a2a';
    ctx.strokeStyle = '#f2c777';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lit > 0.1 ? '#fff7d4' : '#7ae8fa';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Brass end caps (also draggable to tilt smoothly!)
    const caps = [-hl - 4, hl + 4];
    for (let i = 0; i < caps.length; i++) {
      ctx.fillStyle = isHandleHovered || isRotating ? '#ffe09c' : '#c88c3c';
      ctx.beginPath();
      ctx.arc(caps[i], 0, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2d1f12';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Secondary opposite brass tilt grip knob for balanced two-sided mouse control
    const hDist = r.handleDist;
    ctx.strokeStyle = isHandleHovered || isRotating ? '#ffe09c' : 'rgba(242, 199, 119, 0.5)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hl - 6, 0);
    ctx.lineTo(-hDist + 6, 0);
    ctx.stroke();

    ctx.fillStyle = isHandleHovered || isRotating ? '#ffe2a0' : '#a8742f';
    ctx.strokeStyle = '#1b1610';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-hDist, 0, isHandleHovered || isRotating ? 7.6 : 6.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Primary rotation knob stem & brass handle (easy grab target!)
    ctx.strokeStyle = isHandleHovered || isRotating ? '#ffe09c' : 'rgba(242, 199, 119, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hl + 6, 0);
    ctx.lineTo(hDist - 7, 0);
    ctx.stroke();

    ctx.fillStyle = isHandleHovered || isRotating ? '#ffe2a0' : '#c88c3c';
    ctx.strokeStyle = '#1b1610';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(hDist, 0, isHandleHovered || isRotating ? 9.4 : 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny rotate grip dot
    ctx.fillStyle = '#261a0e';
    ctx.beginPath();
    ctx.arc(hDist, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Upright R1 / R2 label badge (expands with live tilt angle while active/tilting)
    ctx.save();
    ctx.font = '700 10px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const showAngle = isSelected || isHovered || isRotating;
    const deg = ((r.angle * 180) / Math.PI);
    const normDeg = (((deg + 180) % 360) + 360) % 360 - 180;
    const labelText = showAngle
      ? r.label + (r.splitter ? ' SPLIT ' : ' ') + normDeg.toFixed(1) + '\u00B0'
      : r.splitter
        ? r.label + ' SPLIT'
        : r.label;
    const badgeW = showAngle ? (r.splitter ? 104 : 74) : (r.splitter ? 62 : 32);
    const badgeY = r.y - 30;
    ctx.fillStyle = isSelected ? 'rgba(10, 42, 62, 0.94)' : 'rgba(4, 18, 32, 0.8)';
    ctx.strokeStyle = isSelected ? '#7cf4ff' : 'rgba(242, 199, 119, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(r.x - badgeW * 0.5, badgeY - 8, badgeW, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSelected ? '#9cf8ff' : '#f2c777';
    ctx.fillText(labelText, r.x, badgeY + 0.5);
    ctx.restore();
  }

  function drawSolarReceiver(ctx, state, receiverObj) {
    const rec = receiverObj || state.receiver;
    const t = state.time;
    const charge = rec.charge;
    const energized = rec.receiving || rec.completed;

    ctx.save();

    // Basalt-and-brass collector mount (wall bracket on Level 2, floor pedestal on Level 1)
    if (rec.wallMount) {
      const wx = rec.wallMountX || 1178;
      ctx.fillStyle = '#222b33';
      ctx.beginPath();
      ctx.moveTo(rec.x + 28, rec.y - 16);
      ctx.lineTo(wx, rec.y - 26);
      ctx.lineTo(wx, rec.y + 26);
      ctx.lineTo(rec.x + 28, rec.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(218, 168, 86, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.strokeStyle = '#9c6e30';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rec.x + 30, rec.y - 8);
      ctx.lineTo(wx - 4, rec.y - 12);
      ctx.moveTo(rec.x + 30, rec.y + 8);
      ctx.lineTo(wx - 4, rec.y + 12);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#222b33';
      ctx.beginPath();
      ctx.moveTo(rec.x - 42, rec.pedestalY + 6);
      ctx.lineTo(rec.x - 28, rec.y + 34);
      ctx.lineTo(rec.x + 28, rec.y + 34);
      ctx.lineTo(rec.x + 42, rec.pedestalY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(218, 168, 86, 0.42)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Pedestal brass strut ribs
      ctx.strokeStyle = '#9c6e30';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rec.x - 18, rec.y + 34);
      ctx.lineTo(rec.x - 26, rec.pedestalY + 4);
      ctx.moveTo(rec.x + 18, rec.y + 34);
      ctx.lineTo(rec.x + 26, rec.pedestalY + 4);
      ctx.stroke();
    }

    ctx.translate(rec.x, rec.y);

    // Broad ambient bioluminescent aura as receiver charges
    const auraR = 64 + charge * 78 + (energized ? Math.sin(t * 6) * 8 : 0);
    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, auraR);
    aura.addColorStop(0, energized ? 'rgba(66, 255, 214, ' + (0.35 + charge * 0.3) + ')' : 'rgba(222, 166, 78, 0.14)');
    aura.addColorStop(0.5, 'rgba(46, 242, 194, ' + (charge * 0.2) + ')');
    aura.addColorStop(1, 'rgba(10, 60, 70, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Rotating outer brass aperture petals
    ctx.save();
    ctx.rotate(rec.petalAngle);
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillStyle = '#3b2b1a';
      ctx.strokeStyle = energized ? '#ffe09c' : '#b88236';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(31, -6);
      ctx.lineTo(44 + charge * 4, -9);
      ctx.lineTo(47 + charge * 4, 0);
      ctx.lineTo(44 + charge * 4, 9);
      ctx.lineTo(31, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Diegetic circular charge meter ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();

    if (charge > 0.005) {
      ctx.strokeStyle = charge >= 0.99 ? '#2ef2c2' : '#ffd878';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = charge >= 0.99 ? '#2ef2c2' : '#ffd878';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Main riveted brass housing bezel
    const rimGrad = ctx.createLinearGradient(-34, -34, 34, 34);
    rimGrad.addColorStop(0, '#f2c777');
    rimGrad.addColorStop(0.5, '#9d6b28');
    rimGrad.addColorStop(1, '#4f3314');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();

    // Dark recessed condenser well
    ctx.fillStyle = '#071b28';
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.fill();

    // Solar prism dome core
    const coreGrad = ctx.createRadialGradient(-7, -7, 3, 0, 0, 28);
    if (charge > 0.05 || energized) {
      coreGrad.addColorStop(0, '#fafff6');
      coreGrad.addColorStop(0.35, '#86ffdf');
      coreGrad.addColorStop(0.75, '#1ca49e');
      coreGrad.addColorStop(1, '#083a46');
    } else {
      coreGrad.addColorStop(0, '#b6dce8');
      coreGrad.addColorStop(0.42, '#2d6882');
      coreGrad.addColorStop(1, '#082030');
    }
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Internal hexagonal collector lattice
    ctx.strokeStyle = energized ? 'rgba(255, 255, 240, 0.55)' : 'rgba(130, 210, 232, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.25;
      const hx = Math.cos(a) * 14;
      const hy = Math.sin(a) * 14;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();

    // Specular glass highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-2, -2, 19, -Math.PI * 0.85, -Math.PI * 0.42);
    ctx.stroke();

    // Receiver label & live concentrated flux readout (on Strategic Level 3)
    const def = N.LEVELS[state.levelId] || N.LEVELS[1];
    const minFlux = def.minFlux || 0;
    const hitInfo =
      state.beam && state.beam.receiverHits ? state.beam.receiverHits[rec.id] : null;
    const fluxPct = hitInfo ? Math.round(hitInfo.flux * 100) : 0;
    const isLowFlux = Boolean(hitInfo && minFlux > 0 && hitInfo.flux < minFlux);

    ctx.font = '700 10px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isLowFlux ? '#ff9f7f' : energized ? '#7cfce0' : '#f2c777';
    ctx.fillText(rec.label || 'SOLAR RECEIVER', 0, 82);

    if (minFlux > 0 && !rec.completed) {
      ctx.font = '700 9px ui-monospace, Consolas, monospace';
      if (hitInfo) {
        ctx.fillStyle = isLowFlux ? '#ff8b6b' : '#7cfce0';
        ctx.fillText(
          isLowFlux
            ? 'LOW FLUX ' + fluxPct + '% (<' + Math.round(minFlux * 100) + '%)'
            : 'CONCENTRATED ' + fluxPct + '%',
          0,
          96
        );
      } else {
        ctx.fillStyle = 'rgba(203, 226, 238, 0.52)';
        ctx.fillText('MIN ' + Math.round(minFlux * 100) + '% FLUX', 0, 96);
      }
    }

    ctx.restore();
  }

  function drawCatoptricRig(ctx, state) {
    const rig = state.rig;
    const isSelected = state.selectedId === 'rig';
    const bob = Math.sin(rig.bobPhase) * 2.5;
    const rx = rig.x;
    const ry = rig.y + bob;

    ctx.save();

    // Soft glowing fiber-optic umbilical drifting upward toward the sunlit canyon opening
    ctx.strokeStyle = 'rgba(242, 206, 128, 0.26)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rx - 8, ry - 26);
    ctx.bezierCurveTo(
      rx - 32, ry - 150,
      rx + 28 + Math.sin(state.time * 0.9) * 16, ry - 290,
      rx + 18, -80
    );
    ctx.stroke();

    ctx.translate(rx, ry);
    ctx.rotate(rig.tilt);

    // Selection halo ring
    if (isSelected) {
      ctx.strokeStyle = 'rgba(124, 244, 255, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Dual lateral ballast tanks (upper and lower brass pods)
    ctx.fillStyle = '#7e5624';
    ctx.strokeStyle = '#f2c777';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-24, 14, 48, 12, 6);
    ctx.fill();
    ctx.stroke();

    // Rear stabilizing skeg & thruster shroud
    ctx.fillStyle = '#2d3a46';
    ctx.strokeStyle = '#c88e3e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-36, -12, 16, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Subtle thruster glow when moving (scales up brightly during high-speed boost or dash!)
    const thrustMag = Math.hypot(rig.thrustDirX, rig.thrustDirY);
    const isBoost = state.battery && (state.battery.boosting || state.battery.dashTimer > 0);
    if (thrustMag > 0.1 || isBoost) {
      const wakeR = isBoost ? 34 : 20;
      const tg = ctx.createRadialGradient(-38, -1, 1, -46, -1, wakeR);
      if (isBoost) {
        tg.addColorStop(0, 'rgba(204, 255, 248, 0.96)');
        tg.addColorStop(0.45, 'rgba(66, 242, 232, 0.58)');
        tg.addColorStop(1, 'rgba(40, 180, 220, 0)');
      } else {
        tg.addColorStop(0, 'rgba(148, 244, 255, 0.72)');
        tg.addColorStop(1, 'rgba(40, 180, 220, 0)');
      }
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(-44, -1, wakeR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main spherical riveted brass diving-bell hull
    const hullGrad = ctx.createRadialGradient(-9, -10, 4, 0, 0, 28);
    hullGrad.addColorStop(0, '#f4cf84');
    hullGrad.addColorStop(0.42, '#c58735');
    hullGrad.addColorStop(0.82, '#6f461b');
    hullGrad.addColorStop(1, '#3a220c');
    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1d0d';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Equatorial brass seam band & rivets
    ctx.strokeStyle = 'rgba(255, 226, 156, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(25, 0);
    ctx.stroke();

    // Glowing cyan cockpit pressure dome
    const glassGrad = ctx.createRadialGradient(-4, -10, 2, 0, -4, 15);
    glassGrad.addColorStop(0, '#d8fbff');
    glassGrad.addColorStop(0.55, '#59d2e8');
    glassGrad.addColorStop(1, '#12465c');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.arc(0, -4, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2c777';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating Catoptric optical emitter turret (un-tilted so beam angle is exact!)
    ctx.rotate(-rig.tilt);
    ctx.translate(0, -4 - bob);
    ctx.rotate(rig.aimAngle);

    // Barrel collar
    ctx.fillStyle = '#402c18';
    ctx.strokeStyle = '#f2c777';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(14, -10, 20, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Focusing aperture ring & glowing solar lens
    ctx.fillStyle = '#d19842';
    ctx.fillRect(30, -12, 7, 24);
    ctx.fillStyle = '#fff5cf';
    ctx.shadowColor = '#ffd878';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(36, 0, 3.8, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();

    // Small RIG badge beneath diving bell
    ctx.save();
    ctx.font = '700 10px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isSelected ? '#9cf8ff' : '#f2c777';
    ctx.fillText('CATOPTRIC RIG', rx, ry + 42);
    ctx.restore();
  }

  function drawSonarPulses(ctx, pulses) {
    ctx.save();
    for (let i = 0; i < pulses.length; i++) {
      const p = pulses[i];
      ctx.strokeStyle = 'rgba(104, 242, 232, ' + p.alpha + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDashRings(ctx, rings) {
    if (!rings || !rings.length) return;
    ctx.save();
    for (let i = 0; i < rings.length; i++) {
      const d = rings[i];
      ctx.strokeStyle = 'rgba(124, 248, 255, ' + d.alpha.toFixed(3) + ')';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDashTrails(ctx, trails) {
    if (!trails || !trails.length) return;
    ctx.save();
    for (let i = 0; i < trails.length; i++) {
      const tr = trails[i];
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.angle || 0);
      ctx.strokeStyle = 'rgba(124, 248, 255, ' + tr.alpha.toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      if (tr.kind === 'reflector') {
        ctx.beginPath();
        ctx.roundRect(-tr.halfLen, -5, tr.halfLen * 2, 10, 4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawMarineParticles(ctx, state) {
    const beamSegs = state.beam ? state.beam.segments : [];

    // Drifting marine snow — glows brightly when drifting inside the solar beam!
    ctx.save();
    for (let i = 0; i < state.marineSnow.length; i++) {
      const m = state.marineSnow[i];
      let litBoost = 0;
      for (let s = 0; s < beamSegs.length; s++) {
        const seg = beamSegs[s];
        const cp = G.closestPointOnSegment(m.x, m.y, seg.x1, seg.y1, seg.x2, seg.y2);
        if (cp.dist < 34) {
          litBoost = Math.max(litBoost, (1 - cp.dist / 34) * 0.9);
        }
      }

      const twinkle = 0.72 + 0.28 * Math.sin(state.time * 2.4 + m.twinkle);
      if (litBoost > 0.05) {
        ctx.fillStyle = 'rgba(255, 246, 198, ' + Math.min(1, m.alpha + litBoost) + ')';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r + litBoost * 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (m.biolum) {
        ctx.fillStyle = 'rgba(84, 245, 224, ' + (m.alpha * twinkle) + ')';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(182, 224, 238, ' + (m.alpha * twinkle) + ')';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rising trench bubbles
    for (let i = 0; i < state.bubbles.length; i++) {
      const b = state.bubbles[i];
      ctx.strokeStyle = 'rgba(176, 232, 248, ' + b.alpha + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(220, 248, 255, ' + (b.alpha * 0.7) + ')';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rig thruster bubbles
    for (let i = 0; i < state.thrusterBubbles.length; i++) {
      const tb = state.thrusterBubbles[i];
      ctx.strokeStyle = 'rgba(196, 244, 255, ' + tb.alpha + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(tb.x, tb.y, tb.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDepthGradients(ctx, state) {
    const zones = state.depthZones || [];
    if (!zones.length) return;
    const ww = state.worldW || W;
    const wh = state.worldH || H;
    const t = state.time;

    ctx.save();
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (z.state === 'clear' || z.intensity <= 0.01) continue;

      const isWarn = z.state === 'warn';
      const isActive = z.state === 'active';
      const pulse = 0.72 + 0.28 * Math.sin(t * (isActive ? 7.5 : 4.5) + i * 1.4);
      const half = z.width * 0.5;

      if (z.axis === 'x') {
        const x1 = z.x - half;
        const x2 = z.x + half;

        if (isWarn) {
          // Telegraph warning corridor before crushing gradient arrives
          ctx.fillStyle = 'rgba(255, 168, 68, ' + (0.09 * z.intensity * pulse).toFixed(3) + ')';
          ctx.fillRect(x1, 0, z.width, wh);

          ctx.strokeStyle = 'rgba(255, 198, 96, ' + (0.68 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -t * 36;
          ctx.beginPath();
          ctx.moveTo(x1, 0);
          ctx.lineTo(x1, wh);
          ctx.moveTo(x2, 0);
          ctx.lineTo(x2, wh);
          ctx.stroke();
          ctx.setLineDash([]);

          // Inward warning chevrons signaling danger zone compression
          ctx.strokeStyle = 'rgba(255, 206, 108, ' + (0.55 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2;
          for (let y = 120; y < wh - 110; y += 110) {
            const drift = Math.sin(t * 5 + y * 0.03) * 5;
            ctx.beginPath();
            ctx.moveTo(x1 + 10 + drift, y - 9);
            ctx.lineTo(x1 + 20 + drift, y);
            ctx.lineTo(x1 + 10 + drift, y + 9);
            ctx.moveTo(x2 - 10 - drift, y - 9);
            ctx.lineTo(x2 - 20 - drift, y);
            ctx.lineTo(x2 - 10 - drift, y + 9);
            ctx.stroke();
          }

          // Top warning pill readout with live countdown
          const labelY = 86;
          ctx.font = '700 10px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(38, 18, 6, 0.86)';
          ctx.strokeStyle = 'rgba(255, 192, 88, 0.78)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(z.x - 66, labelY - 10, 132, 20, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffd988';
          ctx.fillText('\u26A0 PRESSURE IN ' + z.countdown.toFixed(1) + 's', z.x, labelY + 3.5);
        } else {
          // Active crushing depth gradient band (deep indigo -> crimson pressure core)
          const g = ctx.createLinearGradient(x1, 0, x2, 0);
          g.addColorStop(0.0, 'rgba(36, 12, 48, 0)');
          g.addColorStop(0.18, 'rgba(128, 28, 64, ' + (0.28 * z.intensity).toFixed(3) + ')');
          g.addColorStop(0.5, 'rgba(22, 6, 36, ' + (0.62 * z.intensity).toFixed(3) + ')');
          g.addColorStop(0.82, 'rgba(128, 28, 64, ' + (0.28 * z.intensity).toFixed(3) + ')');
          g.addColorStop(1.0, 'rgba(36, 12, 48, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(x1, 0, z.width, wh);

          // Shimmering vertical crushing wave lines
          ctx.strokeStyle = 'rgba(255, 118, 92, ' + (0.34 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 1.6;
          for (let line = -1; line <= 1; line++) {
            const lx = z.x + line * (half * 0.44);
            ctx.beginPath();
            for (let y = 0; y <= wh; y += 36) {
              const wx = lx + Math.sin(y * 0.025 + t * 5.2 + line) * 7;
              if (y === 0) ctx.moveTo(wx, y);
              else ctx.lineTo(wx, y);
            }
            ctx.stroke();
          }

          // Pulsing coral boundary hazard rails
          ctx.strokeStyle = 'rgba(255, 108, 84, ' + (0.62 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x1 + 2, 0);
          ctx.lineTo(x1 + 2, wh);
          ctx.moveTo(x2 - 2, 0);
          ctx.lineTo(x2 - 2, wh);
          ctx.stroke();

          // Top danger badge
          const labelY = 86;
          ctx.font = '700 10px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(54, 10, 20, 0.9)';
          ctx.strokeStyle = 'rgba(255, 102, 82, 0.85)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(z.x - 68, labelY - 10, 136, 20, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ff9a88';
          ctx.fillText('\u26A0 CRUSHING DEPTH', z.x, labelY + 3.5);
        }
      } else {
        // Horizontal rising deep-pressure surge band
        const y1 = z.y - half;
        const y2 = z.y + half;
        if (isWarn) {
          ctx.fillStyle = 'rgba(255, 168, 68, ' + (0.09 * z.intensity * pulse).toFixed(3) + ')';
          ctx.fillRect(0, y1, ww, z.width);
          ctx.strokeStyle = 'rgba(255, 198, 96, ' + (0.68 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -t * 36;
          ctx.beginPath();
          ctx.moveTo(0, y1);
          ctx.lineTo(ww, y1);
          ctx.moveTo(0, y2);
          ctx.lineTo(ww, y2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '700 10px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(38, 18, 6, 0.86)';
          ctx.strokeStyle = 'rgba(255, 192, 88, 0.78)';
          ctx.beginPath();
          ctx.roundRect(ww * 0.5 - 70, y1 + 8, 140, 20, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffd988';
          ctx.fillText('\u26A0 SURGE IN ' + z.countdown.toFixed(1) + 's', ww * 0.5, y1 + 21.5);
        } else {
          const g = ctx.createLinearGradient(0, y1, 0, y2);
          g.addColorStop(0.0, 'rgba(36, 12, 48, 0)');
          g.addColorStop(0.2, 'rgba(128, 28, 64, ' + (0.28 * z.intensity).toFixed(3) + ')');
          g.addColorStop(0.5, 'rgba(22, 6, 36, ' + (0.58 * z.intensity).toFixed(3) + ')');
          g.addColorStop(0.8, 'rgba(128, 28, 64, ' + (0.28 * z.intensity).toFixed(3) + ')');
          g.addColorStop(1.0, 'rgba(36, 12, 48, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, y1, ww, z.width);

          ctx.strokeStyle = 'rgba(255, 108, 84, ' + (0.6 * z.intensity * pulse).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, y1 + 2);
          ctx.lineTo(ww, y1 + 2);
          ctx.moveTo(0, y2 - 2);
          ctx.lineTo(ww, y2 - 2);
          ctx.stroke();

          ctx.font = '700 10px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(54, 10, 20, 0.9)';
          ctx.strokeStyle = 'rgba(255, 102, 82, 0.85)';
          ctx.beginPath();
          ctx.roundRect(ww * 0.5 - 66, y1 + 8, 132, 20, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ff9a88';
          ctx.fillText('\u26A0 DEEP SURGE', ww * 0.5, y1 + 21.5);
        }
      }
    }
    ctx.restore();
  }

  function drawMovingObstacles(ctx, state) {
    const obs = state.movingObstacles || [];
    if (!obs.length) return;
    const t = state.time;

    ctx.save();
    for (let i = 0; i < obs.length; i++) {
      const ob = obs[i];
      const hw = ob.w * 0.5;
      const hh = ob.h * 0.5;
      const x1 = ob.x - hw;
      const y1 = ob.y - hh;

      // Overhead suspension guide cable
      ctx.strokeStyle = 'rgba(130, 162, 180, 0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(ob.x, -40);
      ctx.lineTo(ob.x, y1);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glow flash when actively blocking a sunlight beam
      if (ob.blocking) {
        const bg = ctx.createRadialGradient(ob.x, ob.y, 12, ob.x, ob.y, Math.max(ob.w, ob.h) * 0.95);
        bg.addColorStop(0, 'rgba(255, 174, 72, 0.42)');
        bg.addColorStop(1, 'rgba(255, 120, 48, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, Math.max(ob.w, ob.h) * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main riveted dark-iron ballast shutter body
      const hullGrad = ctx.createLinearGradient(x1, y1, x1 + ob.w, y1 + ob.h);
      hullGrad.addColorStop(0, '#2c3d4b');
      hullGrad.addColorStop(0.5, '#192632');
      hullGrad.addColorStop(1, '#0e1720');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = ob.blocking ? '#ffad54' : 'rgba(218, 168, 86, 0.58)';
      ctx.lineWidth = ob.blocking ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.roundRect(x1, y1, ob.w, ob.h, 5);
      ctx.fill();
      ctx.stroke();

      // Diagonal amber hazard stripes clipped inside shutter
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x1 + 2, y1 + 2, ob.w - 4, ob.h - 4, 4);
      ctx.clip();
      ctx.strokeStyle = ob.blocking ? 'rgba(255, 186, 86, 0.42)' : 'rgba(242, 192, 92, 0.16)';
      ctx.lineWidth = 4;
      for (let s = -ob.h; s < ob.h + ob.w; s += 16) {
        ctx.beginPath();
        ctx.moveTo(x1 - 8, y1 + s);
        ctx.lineTo(x1 + ob.w + 8, y1 + s - ob.w);
        ctx.stroke();
      }
      ctx.restore();

      // Brass rivets at corners
      ctx.fillStyle = ob.blocking ? '#ffe2a0' : '#a47634';
      const rivets = [
        [x1 + 5, y1 + 6], [x1 + ob.w - 5, y1 + 6],
        [x1 + 5, y1 + ob.h - 6], [x1 + ob.w - 5, y1 + ob.h - 6]
      ];
      for (let rv = 0; rv < rivets.length; rv++) {
        ctx.beginPath();
        ctx.arc(rivets[rv][0], rivets[rv][1], 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pulsing top/bottom caution beacons
      const blink = 0.55 + 0.45 * Math.sin(t * 6.5 + i * 2);
      ctx.fillStyle = ob.blocking
        ? 'rgba(255, 130, 74, ' + blink.toFixed(2) + ')'
        : 'rgba(255, 196, 98, ' + (blink * 0.72).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(ob.x, y1 - 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ob.x, y1 + ob.h + 4, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Tiny blocking label when actively intercepting sunlight
      if (ob.blocking) {
        ctx.font = '700 9px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd188';
        ctx.fillText('BLOCKED', ob.x, y1 - 12);
      }
    }
    ctx.restore();
  }

  function drawFinalEnergyCore(ctx, state) {
    const core = state.energyCore;
    if (!core || !core.active) return;
    const t = state.time;
    const unlocked = core.unlocked || core.completed;
    const charge = core.charge || 0;
    const receivers = state.receivers && state.receivers.length ? state.receivers : [];

    ctx.save();

    // Converging power conduits from all 4 Solar Receivers directly into the Final Energy Core!
    for (let i = 0; i < receivers.length; i++) {
      const rc = receivers[i];
      const lit = rc.receiving || rc.completed;
      ctx.save();
      if (lit && unlocked) {
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(46, 242, 194, ' + (0.45 + 0.35 * Math.sin(t * 7 + i)).toFixed(3) + ')';
        ctx.lineWidth = 4.2;
        ctx.shadowColor = '#2ef2c2';
        ctx.shadowBlur = 16;
      } else if (lit) {
        ctx.strokeStyle = 'rgba(255, 224, 132, 0.42)';
        ctx.lineWidth = 2.4;
      } else {
        ctx.strokeStyle = 'rgba(130, 168, 188, 0.16)';
        ctx.lineWidth = 1.6;
      }
      ctx.setLineDash(lit ? [10, 8] : [6, 10]);
      ctx.lineDashOffset = lit ? -t * (unlocked ? 64 : 26) : 0;
      ctx.beginPath();
      ctx.moveTo(rc.x, rc.y);
      ctx.lineTo(core.x, core.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.translate(core.x, core.y);

    // Broad atmospheric energy core halo
    const auraR = unlocked ? 115 + charge * 85 + Math.sin(t * 5) * 10 : 84;
    const aura = ctx.createRadialGradient(0, 0, 14, 0, 0, auraR);
    if (unlocked) {
      aura.addColorStop(0, 'rgba(170, 255, 240, ' + (0.38 + charge * 0.36).toFixed(3) + ')');
      aura.addColorStop(0.5, 'rgba(46, 242, 194, ' + (0.20 + charge * 0.22).toFixed(3) + ')');
      aura.addColorStop(1, 'rgba(16, 80, 96, 0)');
    } else {
      aura.addColorStop(0, 'rgba(242, 199, 119, 0.18)');
      aura.addColorStop(1, 'rgba(10, 28, 46, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Outer counter-rotating brass containment rings
    ctx.save();
    ctx.rotate(core.angle);
    ctx.strokeStyle = unlocked ? '#7cfce0' : 'rgba(242, 199, 119, 0.62)';
    ctx.lineWidth = 3.2;
    ctx.setLineDash(unlocked ? [24, 10] : [14, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, core.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-core.angle * 1.4);
    ctx.strokeStyle = unlocked ? '#ffe28a' : 'rgba(180, 132, 62, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, core.radius - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);

    // Core charge progress arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, core.radius + 20, 0, Math.PI * 2);
    ctx.stroke();
    if (charge > 0.005) {
      ctx.strokeStyle = charge >= 0.99 ? '#2ef2c2' : '#ffe28a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.shadowColor = charge >= 0.99 ? '#2ef2c2' : '#ffe28a';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, 0, core.radius + 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Inner prism reactor sphere
    const sphereGrad = ctx.createRadialGradient(-10, -10, 4, 0, 0, 38);
    if (unlocked) {
      sphereGrad.addColorStop(0, '#ffffff');
      sphereGrad.addColorStop(0.32, '#9effee');
      sphereGrad.addColorStop(0.72, '#1ea8a8');
      sphereGrad.addColorStop(1, '#083a4c');
    } else {
      sphereGrad.addColorStop(0, '#8ba8b8');
      sphereGrad.addColorStop(0.42, '#284052');
      sphereGrad.addColorStop(1, '#0b1824');
    }
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#ffe6a2' : '#a87c3a';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Sealed/Unlocked status text
    const hitCount = state.beam ? (state.beam.receiversHitCount || 0) : 0;
    ctx.font = '700 10px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = unlocked ? '#a6ffea' : '#ffd888';
    ctx.fillText(
      core.completed
        ? 'CORE IGNITED'
        : unlocked
          ? 'CORE ' + Math.round(charge * 100) + '%'
          : 'SEALED (' + hitCount + '/4)',
      0,
      core.radius + 38
    );

    ctx.restore();
  }

  function drawVignette(ctx, viewW, viewH) {
    const cx = viewW * 0.5;
    const cy = viewH * 0.5;
    const outerR = Math.hypot(cx, cy) * 1.05;
    const v = ctx.createRadialGradient(cx, cy, outerR * 0.42, cx, cy, outerR);
    v.addColorStop(0, 'rgba(0, 0, 0, 0)');
    v.addColorStop(1, 'rgba(1, 5, 12, 0.58)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  function computeViewportTransform(viewW, viewH, worldW, worldH) {
    const ww = worldW || W;
    const wh = worldH || H;
    // Fit the logical stage cleanly while abyssal backdrop bleeds edge-to-edge
    const scale = Math.min(viewW / ww, viewH / wh);
    const offsetX = (viewW - ww * scale) * 0.5;
    const offsetY = (viewH - wh * scale) * 0.5;
    return { scale, offsetX, offsetY };
  }

  function renderScene(ctx, state, viewW, viewH) {
    const ww = state.worldW || W;
    const wh = state.worldH || H;
    const xform = computeViewportTransform(viewW, viewH, ww, wh);

    ctx.save();
    ctx.translate(xform.offsetX, xform.offsetY);
    ctx.scale(xform.scale, xform.scale);

    // 1. Deep ocean background & surface caustic god-rays
    drawAbyssBackdrop(ctx, state.time, ww, wh);

    // 2. Distant parallax canyon silhouettes
    drawParallaxRidges(ctx, state.parallax);

    // 3. Majestic Nautilus submarine in the abyssal midground
    drawNautilusSubmarine(ctx, state);

    // 4. Hydrothermal vents & rising mineral plumes
    drawVentsAndPlumes(ctx, state);

    // 5. Swaying deep-sea kelp fronds
    drawKelp(ctx, state.kelp, state.time);

    // 6. Stabilizing anchor cables for reflectors
    drawReflectorTethers(ctx, state);

    // 7. Solid basalt trench walls, floor ridge, platforms & glowing power conduit
    drawTrenchRocks(ctx, state);

    // 8. Crushing depth gradient zones, moving ballast obstacles & dash FX
    drawDepthGradients(ctx, state);
    drawMovingObstacles(ctx, state);
    drawDashTrails(ctx, state.dashTrails);
    drawSonarPulses(ctx, state.sonarPulses);
    drawDashRings(ctx, state.dashRings);

    // 9. Exact ray-traced volumetric solar beam & split branches
    drawSolarBeams(ctx, state);

    // 10. Final Energy Core (Level 6 climax), multi-target sync arcs & receivers
    drawFinalEnergyCore(ctx, state);
    const receivers = state.receivers && state.receivers.length ? state.receivers : [state.receiver];
    if (receivers.length >= 2) {
      const litRecs = receivers.filter(function (rc) { return rc.receiving || rc.completed; });
      if (litRecs.length >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(46, 242, 194, ' + (0.20 + 0.12 * Math.sin(state.time * 5.0)).toFixed(3) + ')';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -state.time * 38;
        ctx.beginPath();
        for (let li = 0; li < litRecs.length - 1; li++) {
          ctx.moveTo(litRecs[li].x, litRecs[li].y);
          ctx.lineTo(litRecs[li + 1].x, litRecs[li + 1].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
    for (let i = 0; i < receivers.length; i++) {
      drawSolarReceiver(ctx, state, receivers[i]);
    }

    // 11. All brass-framed catoptric reflectors (including dichroic splitter)
    for (let i = 0; i < state.reflectors.length; i++) {
      drawReflector(ctx, state, state.reflectors[i]);
    }

    // 12. Player-controlled Catoptric Rig
    drawCatoptricRig(ctx, state);

    // 13. Marine snow (illuminated inside beams!) & rising bubbles
    drawMarineParticles(ctx, state);

    ctx.restore();

    // Soft cinema vignette in screen space
    drawVignette(ctx, viewW, viewH);

    return xform;
  }

  N.renderScene = renderScene;
  N.computeViewportTransform = computeViewportTransform;
})(window);
