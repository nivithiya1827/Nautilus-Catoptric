(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  // HUD references
  const hudBounces = document.getElementById('hud-bounces');
  const hudCharge = document.getElementById('hud-charge');
  const hudChargeBar = document.getElementById('hud-charge-bar');
  const hudActive = document.getElementById('hud-active');
  const statusBanner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const btnAlign = document.getElementById('btn-align');
  const btnReset = document.getElementById('btn-reset');
  const btnAudio = document.getElementById('btn-audio');

  const state = N.createInitialState();
  const audio = N.createAudioEngine();

  let viewW = 1280;
  let viewH = 720;
  let xform = { scale: 1, offsetX: 0, offsetY: 0 };
  let lastTime = performance.now();

  const keys = Object.create(null);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(viewW * dpr));
    canvas.height = Math.max(1, Math.floor(viewH * dpr));
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    xform = N.computeViewportTransform(viewW, viewH);
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - xform.offsetX) / xform.scale,
      y: (sy - xform.offsetY) / xform.scale
    };
  }

  function hitTestInteractables(wx, wy) {
    // Check rotation handles first (most precise grab target)
    for (let i = state.reflectors.length - 1; i >= 0; i--) {
      const r = state.reflectors[i];
      const hx = r.x + Math.cos(r.angle) * r.handleDist;
      const hy = r.y + Math.sin(r.angle) * r.handleDist;
      if (Math.hypot(wx - hx, wy - hy) <= 18) {
        return { type: 'handle', id: r.id, reflector: r };
      }
    }

    // Check reflector mirror bodies
    for (let i = state.reflectors.length - 1; i >= 0; i--) {
      const r = state.reflectors[i];
      const g = G.computeMirrorGeometry(r);
      const cp = G.closestPointOnSegment(wx, wy, g.ax, g.ay, g.bx, g.by);
      if (cp.dist <= 20) {
        return { type: 'reflector', id: r.id, reflector: r };
      }
    }

    // Check catoptric rig body
    if (Math.hypot(wx - state.rig.x, wy - state.rig.y) <= state.rig.radius + 10) {
      return { type: 'rig', id: 'rig' };
    }

    return null;
  }

  function updateCursor() {
    if (state.drag) {
      canvas.style.cursor = state.drag.mode === 'rotate' ? 'grabbing' : 'move';
      return;
    }
    if (!state.hovered) {
      canvas.style.cursor = 'crosshair';
      return;
    }
    if (state.hovered.type === 'handle') {
      canvas.style.cursor = 'grab';
    } else if (state.hovered.type === 'reflector') {
      canvas.style.cursor = 'move';
    } else {
      canvas.style.cursor = 'pointer';
    }
  }

  function triggerSonar() {
    state.sonarPulses.push({
      x: state.rig.x,
      y: state.rig.y,
      r: 18,
      maxR: 620,
      alpha: 0.78
    });
    audio.playSonarPing();
  }

  function updateAudioButton() {
    const on = audio.isEnabled();
    btnAudio.setAttribute('aria-pressed', on ? 'true' : 'false');
    btnAudio.textContent = on ? 'Sound: On' : 'Sound: Off';
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = screenToWorld(e.clientX, e.clientY);
    state.pointerWorld.x = pt.x;
    state.pointerWorld.y = pt.y;
    state.pointerWorld.active = true;

    const hit = hitTestInteractables(pt.x, pt.y);
    if (hit && hit.type === 'handle') {
      state.selectedId = hit.id;
      state.autoAlignActive = false;
      state.drag = {
        mode: 'rotate',
        id: hit.id
      };
      canvas.setPointerCapture(e.pointerId);
      updateCursor();
      return;
    }

    if (hit && hit.type === 'reflector') {
      state.selectedId = hit.id;
      state.autoAlignActive = false;
      state.drag = {
        mode: 'move',
        id: hit.id,
        offsetX: hit.reflector.x - pt.x,
        offsetY: hit.reflector.y - pt.y
      };
      canvas.setPointerCapture(e.pointerId);
      updateCursor();
      return;
    }

    if (hit && hit.type === 'rig') {
      state.selectedId = 'rig';
      state.autoAlignActive = false;
      updateCursor();
      return;
    }

    // Clicking open water selects the rig and aims directly there
    state.selectedId = 'rig';
    state.autoAlignActive = false;
    state.rig.targetAimAngle = Math.atan2(pt.y - (state.rig.y - 4), pt.x - state.rig.x);
    updateCursor();
  }

  function onPointerMove(e) {
    const pt = screenToWorld(e.clientX, e.clientY);
    state.pointerWorld.x = pt.x;
    state.pointerWorld.y = pt.y;
    state.pointerWorld.active = true;

    if (state.drag) {
      const refl = state.reflectors.find(function (r) { return r.id === state.drag.id; });
      if (refl) {
        if (state.drag.mode === 'rotate') {
          refl.targetAngle = Math.atan2(pt.y - refl.y, pt.x - refl.x);
        } else if (state.drag.mode === 'move') {
          refl.x = G.clamp(pt.x + state.drag.offsetX, 155, 1110);
          refl.y = G.clamp(pt.y + state.drag.offsetY, 75, 515);
          const circle = { x: refl.x, y: refl.y, radius: 42 };
          G.resolveCircleAgainstPolygons(circle, state.colliders);
          refl.x = circle.x;
          refl.y = circle.y;
        }
      }
      return;
    }

    state.hovered = hitTestInteractables(pt.x, pt.y);
    updateCursor();

    // Smooth live aiming of the Catoptric Rig turret when cursor moves over open water
    if (!state.hovered && !state.autoAlignActive && state.selectedId === 'rig') {
      state.rig.targetAimAngle = Math.atan2(pt.y - (state.rig.y - 4), pt.x - state.rig.x);
    }
  }

  function onPointerUp(e) {
    if (state.drag) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      state.drag = null;
      state.hovered = hitTestInteractables(state.pointerWorld.x, state.pointerWorld.y);
      updateCursor();
    }
  }

  function onWheel(e) {
    e.preventDefault();
    const delta = Math.sign(e.deltaY) * 0.065;
    // Rotate hovered reflector, or selected reflector, or rig turret
    let targetRefl = null;
    if (state.hovered && (state.hovered.type === 'reflector' || state.hovered.type === 'handle')) {
      targetRefl = state.hovered.reflector;
      state.selectedId = targetRefl.id;
    } else if (state.selectedId === 'R1' || state.selectedId === 'R2') {
      targetRefl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
    }

    state.autoAlignActive = false;
    if (targetRefl) {
      targetRefl.targetAngle += delta;
    } else {
      state.rig.targetAimAngle += delta;
    }
  }

  function onKeyDown(e) {
    const code = e.code;
    keys[code] = true;

    if (
      code === 'ArrowUp' || code === 'ArrowDown' ||
      code === 'ArrowLeft' || code === 'ArrowRight' ||
      code === 'Space' || code === 'Tab'
    ) {
      e.preventDefault();
    }

    if (code === 'Digit1') {
      state.selectedId = 'R1';
    } else if (code === 'Digit2') {
      state.selectedId = 'R2';
    } else if (code === 'Digit0' || code === 'Escape') {
      state.selectedId = 'rig';
    } else if (code === 'Tab') {
      const order = ['rig', 'R1', 'R2'];
      const next = (order.indexOf(state.selectedId) + 1) % order.length;
      state.selectedId = order[next];
    } else if (code === 'Space') {
      triggerSonar();
    } else if (code === 'KeyR') {
      N.resetSceneEntities(state);
    } else if (code === 'KeyM') {
      audio.toggle();
      updateAudioButton();
    }
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  btnAlign.addEventListener('click', function () {
    N.alignReflectorsToSolution(state);
  });

  btnReset.addEventListener('click', function () {
    N.resetSceneEntities(state);
  });

  btnAudio.addEventListener('click', function () {
    audio.toggle();
    updateAudioButton();
  });

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);

  function updateSimulation(dt) {
    state.time += dt;

    // 1. Player-controlled Catoptric Rig physics (buoyant inertia & drag)
    const rig = state.rig;
    let moveX = 0;
    let moveY = 0;
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;
    if (keys.KeyW || keys.ArrowUp) moveY -= 1;
    if (keys.KeyS || keys.ArrowDown) moveY += 1;

    if (moveX !== 0 || moveY !== 0) {
      const mn = G.normalize(moveX, moveY);
      moveX = mn.x;
      moveY = mn.y;
      state.autoAlignActive = false;
    }

    const accel = 460;
    rig.vx += moveX * accel * dt;
    rig.vy += moveY * accel * dt;

    // Hydrodynamic drag
    const damping = Math.exp(-3.4 * dt);
    rig.vx *= damping;
    rig.vy *= damping;

    rig.x += rig.vx * dt;
    rig.y += rig.vy * dt;

    // Clamp inside visible abyssal canyon
    rig.x = G.clamp(rig.x, 128, 1132);
    rig.y = G.clamp(rig.y, 76, 560);
    G.resolveCircleAgainstPolygons(rig, state.colliders);

    rig.thrustDirX = moveX;
    rig.thrustDirY = moveY;
    rig.bobPhase += dt * 1.9;
    rig.tilt = G.lerp(rig.tilt, G.clamp(rig.vx * 0.0014, -0.2, 0.2), Math.min(1, dt * 8));

    // Spawn delicate thruster bubbles when piloting
    if ((Math.abs(moveX) > 0.1 || Math.abs(moveY) > 0.1) && Math.random() < 0.45) {
      state.thrusterBubbles.push({
        x: rig.x - moveX * 30 + (Math.random() - 0.5) * 8,
        y: rig.y - moveY * 14 + (Math.random() - 0.5) * 10,
        vx: -moveX * (38 + Math.random() * 28) + (Math.random() - 0.5) * 16,
        vy: -18 - Math.random() * 24,
        r: 1.5 + Math.random() * 3.1,
        alpha: 0.58
      });
    }

    // 2. Keyboard rotation (Q/E or Z/C or [/]) for selected reflector or rig
    let rotInput = 0;
    if (keys.KeyQ || keys.KeyZ || keys.BracketLeft) rotInput -= 1;
    if (keys.KeyE || keys.KeyC || keys.BracketRight) rotInput += 1;
    if (rotInput !== 0) {
      state.autoAlignActive = false;
      const rotSpeed = 1.45;
      if (state.selectedId === 'R1' || state.selectedId === 'R2') {
        const refl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
        if (refl) refl.targetAngle += rotInput * rotSpeed * dt;
      } else {
        rig.targetAimAngle += rotInput * rotSpeed * dt;
      }
    }

    // Smooth angular interpolation
    rig.aimAngle = G.lerpAngle(rig.aimAngle, rig.targetAimAngle, Math.min(1, dt * 13));
    for (let i = 0; i < state.reflectors.length; i++) {
      const r = state.reflectors[i];
      r.angle = G.lerpAngle(r.angle, r.targetAngle, Math.min(1, dt * 14));
    }

    // 3. Exact 2D ray-cast & double-sided catoptric reflection trace
    const beam = G.traceSolarBeam(state, 8);
    state.beam = beam;

    // Trigger subtle harmonic chime when a new reflector locks into the beam
    if (state.prevHitIds.size !== beam.reflectorsHit.size) {
      let gained = false;
      beam.reflectorsHit.forEach(function (id) {
        if (!state.prevHitIds.has(id)) gained = true;
      });
      if (gained) {
        audio.playMirrorLock(beam.bounceCount);
      }
    }
    state.prevHitIds = beam.reflectorsHit;

    for (let i = 0; i < state.reflectors.length; i++) {
      const r = state.reflectors[i];
      const hit = beam.reflectorsHit.has(r.id);
      r.hitGlow = G.lerp(r.hitGlow, hit ? 1 : 0, Math.min(1, dt * 9));
    }

    // 4. Solar receiver charging & completion state
    const rec = state.receiver;
    rec.receiving = beam.hitsReceiver;
    if (rec.receiving) {
      const boost = beam.bounceCount >= 2 ? 0.56 : 0.42;
      rec.charge = G.clamp(rec.charge + boost * dt, 0, 1);
      if (rec.charge >= 1 && !rec.completed) {
        rec.completed = true;
        audio.playReceiverComplete();
        state.sonarPulses.push({ x: rec.x, y: rec.y, r: 26, maxR: 720, alpha: 0.78 });
      }
    } else if (!rec.completed) {
      rec.charge = G.clamp(rec.charge - 0.14 * dt, 0, 1);
    }

    rec.petalAngle += dt * (rec.receiving ? 1.4 : rec.completed ? 0.55 : 0.18);
    audio.updateCharge(rec.charge, rec.receiving);

    // 5. Background Nautilus submarine gentle idle motion
    const sub = state.submarine;
    sub.x = sub.baseX + Math.sin(state.time * 0.22) * 14;
    sub.y = sub.baseY + Math.sin(state.time * 0.42) * 6;
    sub.propPhase += dt * 4.8;
    const targetBeacon = rec.completed ? 1 : rec.charge * 0.85;
    sub.beaconPower = G.lerp(sub.beaconPower, targetBeacon, Math.min(1, dt * 3));

    // 6. Ambient marine snow & rising bubbles
    for (let i = 0; i < state.marineSnow.length; i++) {
      const m = state.marineSnow[i];
      m.x += (m.vx + Math.sin(state.time * 0.5 + m.twinkle) * 5) * dt;
      m.y += m.vy * dt;
      if (m.y > N.WORLD_H + 50) {
        m.y = -40;
        m.x = Math.random() * (N.WORLD_W + 220) - 110;
      }
      if (m.x < -120) m.x = N.WORLD_W + 110;
      if (m.x > N.WORLD_W + 120) m.x = -110;
    }

    for (let i = 0; i < state.bubbles.length; i++) {
      const b = state.bubbles[i];
      b.y -= b.speed * dt;
      b.x = b.baseX + Math.sin(state.time * 1.4 + b.wobblePhase) * b.wobbleAmp;
      if (b.y < -40) {
        b.y = 580 + Math.random() * 40;
      }
    }

    for (let i = state.thrusterBubbles.length - 1; i >= 0; i--) {
      const tb = state.thrusterBubbles[i];
      tb.x += tb.vx * dt;
      tb.y += tb.vy * dt;
      tb.vx *= Math.exp(-2.2 * dt);
      tb.alpha -= dt * 0.55;
      tb.r += dt * 1.4;
      if (tb.alpha <= 0.02) {
        state.thrusterBubbles.splice(i, 1);
      }
    }

    // 7. Expanding sonar pulses
    for (let i = state.sonarPulses.length - 1; i >= 0; i--) {
      const p = state.sonarPulses[i];
      p.r += 340 * dt;
      p.alpha = Math.max(0, (1 - p.r / p.maxR) * 0.72);
      if (p.r >= p.maxR) {
        state.sonarPulses.splice(i, 1);
      }
    }
  }

  function syncHud() {
    const beam = state.beam;
    hudBounces.textContent = beam ? String(beam.bounceCount) : '0';
    const pct = Math.round(state.receiver.charge * 100);
    hudCharge.textContent = pct + '%';
    hudChargeBar.style.width = pct + '%';
    hudActive.textContent = state.selectedId.toUpperCase();

    if (state.receiver.completed) {
      statusBanner.classList.add('visible');
      statusText.textContent =
        beam && beam.hitsReceiver && beam.bounceCount >= 2
          ? '2-BOUNCE HARMONIC LOCK — CONDUIT ENERGIZED'
          : 'SOLAR CONDUIT ENERGIZED';
    } else if (state.receiver.receiving) {
      statusBanner.classList.add('visible');
      statusText.textContent =
        beam.bounceCount >= 2
          ? 'CHARGING VIA ' + beam.bounceCount + ' REFLECTORS'
          : 'RECEIVER CHARGING';
    } else {
      statusBanner.classList.remove('visible');
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    updateSimulation(dt);
    xform = N.renderScene(ctx, state, viewW, viewH);
    syncHud();

    requestAnimationFrame(frame);
  }

  resize();
  // Kick off with a subtle welcome sonar ring from the submarine horizon
  state.sonarPulses.push({ x: state.submarine.x, y: state.submarine.y - 32, r: 30, maxR: 540, alpha: 0.42 });
  requestAnimationFrame(frame);
})(window);
