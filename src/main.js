(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  // HUD references
  const hudEyebrow = document.getElementById('hud-eyebrow');
  const hudLevelTitle = document.getElementById('hud-level-title');
  const btnLvl1 = document.getElementById('btn-lvl-1');
  const btnLvl2 = document.getElementById('btn-lvl-2');
  const hudBounces = document.getElementById('hud-bounces');
  const hudCharge = document.getElementById('hud-charge');
  const hudChargeBar = document.getElementById('hud-charge-bar');
  const hudEnergy = document.getElementById('hud-energy');
  const hudActive = document.getElementById('hud-active');
  const hudAngle = document.getElementById('hud-angle');
  const statusBanner = document.getElementById('status-banner');
  const statusText = document.getElementById('status-text');
  const objR1 = document.getElementById('obj-r1');
  const objR2 = document.getElementById('obj-r2');
  const objRec = document.getElementById('obj-rec');
  const objR1Text = document.getElementById('obj-r1-text');
  const objR2Text = document.getElementById('obj-r2-text');
  const objRecText = document.getElementById('obj-rec-text');
  const completeBackdrop = document.getElementById('level-complete-backdrop');
  const puzzleCompleteCard = document.getElementById('puzzle-complete');
  const pcBadge = document.getElementById('pc-badge');
  const pcTitle = document.getElementById('pc-title');
  const pcSubtitle = document.getElementById('pc-subtitle');
  const pcStars = document.getElementById('pc-stars');
  const pcUnlock = document.getElementById('pc-unlock');
  const pcUnlockText = document.getElementById('pc-unlock-text');
  const pcScore = document.getElementById('pc-score');
  const pcEnergy = document.getElementById('pc-energy');
  const pcTime = document.getElementById('pc-time');
  const celebrationVignette = document.getElementById('celebration-vignette');
  const btnReplay = document.getElementById('btn-replay');
  const btnNextLevel = document.getElementById('btn-next-level');
  const btnAlign = document.getElementById('btn-align');
  const btnReset = document.getElementById('btn-reset');
  const btnAudio = document.getElementById('btn-audio');

  let countUpShown = false;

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
    // Check both outer brass rotation handles first (easy grab targets)
    for (let i = state.reflectors.length - 1; i >= 0; i--) {
      const r = state.reflectors[i];
      const cosA = Math.cos(r.angle);
      const sinA = Math.sin(r.angle);
      const hxPos = r.x + cosA * r.handleDist;
      const hyPos = r.y + sinA * r.handleDist;
      const hxNeg = r.x - cosA * r.handleDist;
      const hyNeg = r.y - sinA * r.handleDist;
      if (
        Math.hypot(wx - hxPos, wy - hyPos) <= 20 ||
        Math.hypot(wx - hxNeg, wy - hyNeg) <= 18
      ) {
        return { type: 'handle', id: r.id, reflector: r, side: Math.hypot(wx - hxPos, wy - hyPos) <= 20 ? 1 : -1 };
      }
    }

    // Check reflector end caps (outer ~35% of mirror length rotates cleanly)
    // and inner center body (moves smoothly)
    for (let i = state.reflectors.length - 1; i >= 0; i--) {
      const r = state.reflectors[i];
      const g = G.computeMirrorGeometry(r);
      const cp = G.closestPointOnSegment(wx, wy, g.ax, g.ay, g.bx, g.by);
      if (cp.dist <= 22) {
        const along = Math.hypot(cp.x - r.x, cp.y - r.y);
        if (along >= r.halfLength * 0.7) {
          const sign = (cp.x - r.x) * g.tx + (cp.y - r.y) * g.ty >= 0 ? 1 : -1;
          return { type: 'handle', id: r.id, reflector: r, side: sign };
        }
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
    const isRightButton = e.button === 2;
    if (e.button !== 0 && !isRightButton && e.pointerType === 'mouse') return;

    const pt = screenToWorld(e.clientX, e.clientY);
    state.pointerWorld.x = pt.x;
    state.pointerWorld.y = pt.y;
    state.pointerWorld.active = true;

    const hit = hitTestInteractables(pt.x, pt.y);

    // Right-click drag anywhere on a reflector smoothly rotates/tilts it around its pivot
    if (isRightButton && hit && (hit.type === 'reflector' || hit.type === 'handle')) {
      const r = hit.reflector;
      state.selectedId = hit.id;
      state.autoAlignActive = false;
      const grabAngle = Math.atan2(pt.y - r.y, pt.x - r.x);
      state.drag = {
        mode: 'rotate',
        id: hit.id,
        angleOffset: G.wrapAngle(r.angle - grabAngle)
      };
      canvas.setPointerCapture(e.pointerId);
      updateCursor();
      return;
    }

    if (hit && hit.type === 'handle') {
      const r = hit.reflector;
      state.selectedId = hit.id;
      state.autoAlignActive = false;
      const grabAngle = Math.atan2(pt.y - r.y, pt.x - r.x);
      state.drag = {
        mode: 'rotate',
        id: hit.id,
        angleOffset: G.wrapAngle(r.angle - grabAngle)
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

    // Right-click drag in open water smoothly rotates the currently active reflector
    if (isRightButton && (state.selectedId === 'R1' || state.selectedId === 'R2')) {
      const refl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
      if (refl) {
        state.autoAlignActive = false;
        const grabAngle = Math.atan2(pt.y - refl.y, pt.x - refl.x);
        state.drag = {
          mode: 'rotate',
          id: refl.id,
          angleOffset: G.wrapAngle(refl.angle - grabAngle)
        };
        canvas.setPointerCapture(e.pointerId);
        updateCursor();
        return;
      }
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
          const ptrAngle = Math.atan2(pt.y - refl.y, pt.x - refl.x);
          const nextAngle = ptrAngle + (state.drag.angleOffset || 0);
          if (state.precisionMode) {
            // Damp angular drag steps when holding Shift for fine sunlight control
            refl.targetAngle = G.lerpAngle(refl.targetAngle, nextAngle, 0.35);
          } else {
            refl.targetAngle = nextAngle;
          }
          refl.angVel = 0;
        } else if (state.drag.mode === 'move') {
          const tx = G.clamp(pt.x + state.drag.offsetX, 155, 1110);
          const ty = G.clamp(pt.y + state.drag.offsetY, 75, 515);
          const circle = { x: tx, y: ty, radius: 44 };
          G.resolveCircleAgainstPolygons(circle, state.colliders);
          refl.targetX = circle.x;
          refl.targetY = circle.y;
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
    const fineScale = state.precisionMode ? 0.28 : 1.0;
    const delta = Math.sign(e.deltaY) * 0.065 * fineScale;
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

  function syncLevelChrome() {
    const def = N.LEVELS[state.levelId] || N.LEVELS[1];
    if (hudEyebrow) hudEyebrow.textContent = def.eyebrow;
    if (hudLevelTitle) hudLevelTitle.textContent = def.title;
    if (objR1Text) objR1Text.innerHTML = def.objectives[0];
    if (objR2Text) objR2Text.innerHTML = def.objectives[1];
    if (objRecText) objRecText.innerHTML = def.objectives[2];

    const l2Unlocked = state.maxUnlockedLevel >= 2;
    if (btnLvl1) {
      btnLvl1.classList.toggle('active', state.levelId === 1);
    }
    if (btnLvl2) {
      btnLvl2.classList.toggle('active', state.levelId === 2);
      btnLvl2.classList.toggle('locked', !l2Unlocked);
      btnLvl2.setAttribute('aria-disabled', l2Unlocked ? 'false' : 'true');
      btnLvl2.textContent = l2Unlocked ? 'L2' : '\uD83D\uDD12 L2';
      btnLvl2.title = l2Unlocked
        ? 'Level 2: The Abyssal Arch'
        : 'Complete Level 1 to unlock Level 2';
    }
  }

  function animateCompletionStats(targetScore, targetEnergy, targetTime, starCount) {
    const start = performance.now();
    const duration = 950;
    const starEls = pcStars ? pcStars.querySelectorAll('.star') : [];
    for (let i = 0; i < starEls.length; i++) {
      starEls[i].classList.toggle('earned', i < starCount);
    }

    function step(now) {
      if (!state.puzzle.solved) return;
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      if (pcScore) pcScore.textContent = Math.round(targetScore * eased).toLocaleString();
      if (pcEnergy) pcEnergy.textContent = Math.round(targetEnergy * eased) + ' kJ';
      if (pcTime) pcTime.textContent = (targetTime * eased).toFixed(1) + 's';
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function switchLevel(levelId) {
    countUpShown = false;
    N.loadLevel(state, levelId);
    syncLevelChrome();
  }

  if (btnLvl1) {
    btnLvl1.addEventListener('click', function () {
      switchLevel(1);
    });
  }

  if (btnLvl2) {
    btnLvl2.addEventListener('click', function () {
      if (state.maxUnlockedLevel >= 2) {
        switchLevel(2);
      } else {
        btnLvl2.classList.remove('shake');
        void btnLvl2.offsetWidth;
        btnLvl2.classList.add('shake');
      }
    });
  }

  btnReset.addEventListener('click', function () {
    countUpShown = false;
    N.resetSceneEntities(state);
    syncLevelChrome();
  });

  if (btnReplay) {
    btnReplay.addEventListener('click', function () {
      countUpShown = false;
      N.resetSceneEntities(state);
      syncLevelChrome();
    });
  }

  if (btnNextLevel) {
    btnNextLevel.addEventListener('click', function () {
      if (state.levelId === 1) {
        switchLevel(2);
      } else {
        switchLevel(1);
      }
    });
  }

  btnAudio.addEventListener('click', function () {
    audio.toggle();
    updateAudioButton();
  });

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resize);

  function separateCirclePair(a, b, minDist) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.001 && d < minDist) {
      const overlap = (minDist - d) * 0.5;
      const nx = dx / d;
      const ny = dy / d;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
    }
  }

  function updateSimulation(dt) {
    state.time += dt;

    // Shift enables precision micro-control for movement and tilting
    state.precisionMode = Boolean(keys.ShiftLeft || keys.ShiftRight);
    const fineFactor = state.precisionMode ? 0.28 : 1.0;

    // Shared directional keyboard input (controls whichever mechanism is active!)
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

    const activeRefl =
      state.selectedId === 'R1' || state.selectedId === 'R2'
        ? state.reflectors.find(function (r) { return r.id === state.selectedId; })
        : null;

    // 1. Player-controlled Catoptric Rig physics (buoyant inertia & drag)
    const rig = state.rig;
    const rigMoveX = activeRefl ? 0 : moveX;
    const rigMoveY = activeRefl ? 0 : moveY;

    const rigAccel = 470 * fineFactor;
    rig.vx += rigMoveX * rigAccel * dt;
    rig.vy += rigMoveY * rigAccel * dt;

    // Hydrodynamic drag
    const damping = Math.exp(-3.6 * dt);
    rig.vx *= damping;
    rig.vy *= damping;

    rig.x += rig.vx * dt;
    rig.y += rig.vy * dt;

    // Clamp inside visible abyssal canyon
    rig.x = G.clamp(rig.x, 128, 1132);
    rig.y = G.clamp(rig.y, 76, 560);
    G.resolveCircleAgainstPolygons(rig, state.colliders);

    rig.thrustDirX = rigMoveX;
    rig.thrustDirY = rigMoveY;
    rig.bobPhase += dt * 1.9;
    rig.tilt = G.lerp(rig.tilt, G.clamp(rig.vx * 0.0014, -0.2, 0.2), Math.min(1, dt * 8));

    // Spawn delicate thruster bubbles when piloting the rig
    if ((Math.abs(rigMoveX) > 0.1 || Math.abs(rigMoveY) > 0.1) && Math.random() < 0.45) {
      state.thrusterBubbles.push({
        x: rig.x - rigMoveX * 30 + (Math.random() - 0.5) * 8,
        y: rig.y - rigMoveY * 14 + (Math.random() - 0.5) * 10,
        vx: -rigMoveX * (38 + Math.random() * 28) + (Math.random() - 0.5) * 16,
        vy: -18 - Math.random() * 24,
        r: 1.5 + Math.random() * 3.1,
        alpha: 0.58
      });
    }

    // 2. Smooth buoyant movement for both optical reflectors (keyboard OR mouse-drag)
    const reflDamp = Math.exp(-4.4 * dt);
    for (let i = 0; i < state.reflectors.length; i++) {
      const r = state.reflectors[i];
      const isDraggingMove = state.drag && state.drag.mode === 'move' && state.drag.id === r.id;

      if (isDraggingMove) {
        // Weighted underwater follow toward pointer drag target
        const follow = Math.min(1, dt * 14);
        r.vx = (r.targetX - r.x) * 8;
        r.vy = (r.targetY - r.y) * 8;
        r.x = G.lerp(r.x, r.targetX, follow);
        r.y = G.lerp(r.y, r.targetY, follow);
        r.thrustDirX = 0;
        r.thrustDirY = 0;
      } else {
        const isKeyboardActive = activeRefl && activeRefl.id === r.id;
        const rmx = isKeyboardActive ? moveX : 0;
        const rmy = isKeyboardActive ? moveY : 0;
        const rAccel = 520 * fineFactor;
        r.vx += rmx * rAccel * dt;
        r.vy += rmy * rAccel * dt;
        r.vx *= reflDamp;
        r.vy *= reflDamp;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.targetX = r.x;
        r.targetY = r.y;
        r.thrustDirX = rmx;
        r.thrustDirY = rmy;

        if ((Math.abs(rmx) > 0.1 || Math.abs(rmy) > 0.1) && Math.random() < 0.35) {
          state.thrusterBubbles.push({
            x: r.x - rmx * 24 + (Math.random() - 0.5) * 14,
            y: r.y - rmy * 16 + (Math.random() - 0.5) * 10,
            vx: -rmx * (30 + Math.random() * 20),
            vy: -14 - Math.random() * 18,
            r: 1.2 + Math.random() * 2.4,
            alpha: 0.45
          });
        }
      }

      r.x = G.clamp(r.x, 155, 1110);
      r.y = G.clamp(r.y, 75, 515);
      const rc = { x: r.x, y: r.y, radius: 44 };
      G.resolveCircleAgainstPolygons(rc, state.colliders);
      r.x = rc.x;
      r.y = rc.y;
    }

    // Soft separation so reflectors and rig never stack awkwardly on top of each other
    if (state.reflectors.length >= 2) {
      separateCirclePair(state.reflectors[0], state.reflectors[1], 118);
    }
    for (let i = 0; i < state.reflectors.length; i++) {
      separateCirclePair(rig, state.reflectors[i], 86);
      const r = state.reflectors[i];
      r.x = G.clamp(r.x, 155, 1110);
      r.y = G.clamp(r.y, 75, 515);
      const rc = { x: r.x, y: r.y, radius: 44 };
      G.resolveCircleAgainstPolygons(rc, state.colliders);
      r.x = rc.x;
      r.y = rc.y;
    }
    rig.x = G.clamp(rig.x, 128, 1132);
    rig.y = G.clamp(rig.y, 76, 560);
    G.resolveCircleAgainstPolygons(rig, state.colliders);

    // 3. Smooth inertia-based keyboard rotation & tilting (Q/E, Z/C, [/])
    let rotInput = 0;
    if (keys.KeyQ || keys.KeyZ || keys.BracketLeft) rotInput -= 1;
    if (keys.KeyE || keys.KeyC || keys.BracketRight) rotInput += 1;

    const rotAccel = 6.2 * fineFactor;
    const rotDamp = Math.exp(-5.8 * dt);

    if (rotInput !== 0) {
      state.autoAlignActive = false;
      if (activeRefl) {
        activeRefl.angVel += rotInput * rotAccel * dt;
      } else {
        rig.angVel += rotInput * rotAccel * dt;
      }
    }

    rig.angVel *= rotDamp;
    if (Math.abs(rig.angVel) > 0.0005) {
      rig.targetAimAngle += rig.angVel * dt;
    }
    rig.aimAngle = G.lerpAngle(rig.aimAngle, rig.targetAimAngle, Math.min(1, dt * 14));

    for (let i = 0; i < state.reflectors.length; i++) {
      const r = state.reflectors[i];
      r.angVel *= rotDamp;
      if (Math.abs(r.angVel) > 0.0005) {
        r.targetAngle += r.angVel * dt;
      }
      r.angle = G.lerpAngle(r.angle, r.targetAngle, Math.min(1, dt * 15));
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

    // Spawn luminous caustic sparks flying off reflectors and into the Solar Receiver
    for (let i = 0; i < beam.segments.length; i++) {
      const seg = beam.segments[i];
      if (seg.hitKind === 'reflector' && Math.random() < 0.42) {
        const spread = (Math.random() - 0.5) * 1.1;
        const speed = 32 + Math.random() * 68;
        const dirA = Math.atan2(seg.outDirY, seg.outDirX) + spread;
        state.lightSparks.push({
          x: seg.x2,
          y: seg.y2,
          vx: Math.cos(dirA) * speed,
          vy: Math.sin(dirA) * speed,
          r: 1.0 + Math.random() * 1.8,
          alpha: 0.85,
          rgb: '170, 248, 255',
          life: 0.45 + Math.random() * 0.4
        });
      } else if (seg.hitKind === 'receiver' && Math.random() < 0.58) {
        const a = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * 58;
        state.lightSparks.push({
          x: seg.x2,
          y: seg.y2,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 12,
          r: 1.2 + Math.random() * 2.1,
          alpha: 0.92,
          rgb: '130, 255, 224',
          life: 0.5 + Math.random() * 0.45
        });
      } else if (seg.hitKind === 'rock' && Math.random() < 0.16) {
        const a = Math.atan2(seg.ny, seg.nx) + (Math.random() - 0.5) * 1.4;
        const speed = 18 + Math.random() * 34;
        state.lightSparks.push({
          x: seg.x2,
          y: seg.y2,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          r: 0.9 + Math.random() * 1.4,
          alpha: 0.68,
          rgb: '255, 224, 148',
          life: 0.35 + Math.random() * 0.35
        });
      }
    }

    for (let i = state.lightSparks.length - 1; i >= 0; i--) {
      const sp = state.lightSparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= Math.exp(-2.8 * dt);
      sp.vy *= Math.exp(-2.8 * dt);
      sp.life -= dt;
      sp.alpha = Math.max(0, sp.life * 1.6);
      if (sp.life <= 0) {
        state.lightSparks.splice(i, 1);
      }
    }
    if (state.lightSparks.length > 90) {
      state.lightSparks.splice(0, state.lightSparks.length - 90);
    }

    // 4. First Puzzle progression & Solar Receiver charging (requires BOTH R1 & R2)
    const rec = state.receiver;
    const pz = state.puzzle;
    const reflCount = beam.reflectorsHit.size;
    const validPuzzleHit = beam.hitsReceiver && reflCount >= 2;
    rec.receiving = beam.hitsReceiver;
    pz.needsBothWarning = beam.hitsReceiver && reflCount < 2;

    if (!pz.solved) {
      pz.elapsed += dt;
    }
    if (pz.celebrateFlash > 0) {
      pz.celebrateFlash = Math.max(0, pz.celebrateFlash - dt);
    }

    if (validPuzzleHit) {
      rec.charge = G.clamp(rec.charge + 0.56 * dt, 0, 1);
      if (!pz.solved) {
        const fluxRate = 0.65 + (beam.deliveredFlux || 0.5) * 0.8;
        pz.energyCollected = Math.min(
          pz.energyTarget,
          Math.max(pz.energyCollected, rec.charge * pz.energyTarget * (0.85 + 0.15 * fluxRate))
        );
      }
      if (rec.charge >= 1 && !rec.completed) {
        rec.completed = true;
        pz.solved = true;
        pz.solveTime = pz.elapsed;
        pz.solvedFlux = beam.deliveredFlux || 0;
        pz.energyCollected = Math.round(
          pz.energyTarget * (0.75 + 0.45 * pz.solvedFlux)
        );
        const def = N.LEVELS[state.levelId] || N.LEVELS[1];
        const speedBonus = Math.round(Math.max(0, def.parTime * 1.8 - pz.solveTime) * 18);
        const fluxBonus = Math.round(pz.solvedFlux * 650);
        pz.score = def.baseScore + fluxBonus + speedBonus;
        pz.stars = pz.score >= def.baseScore + 780 ? 3 : pz.score >= def.baseScore + 460 ? 2 : 1;

        if (state.levelId === 1 && state.maxUnlockedLevel < 2) {
          state.maxUnlockedLevel = 2;
          pz.justUnlockedLevel2 = true;
          N.saveMaxUnlockedLevel(2);
          syncLevelChrome();
        }

        pz.celebrateFlash = 1.6;
        audio.playReceiverComplete();
        state.sonarPulses.push({ x: rec.x, y: rec.y, r: 24, maxR: 780, alpha: 0.85 });
        state.sonarPulses.push({ x: state.submarine.x, y: state.submarine.y - 24, r: 20, maxR: 640, alpha: 0.65 });
        // Celebratory rising bioluminescent burst from the Solar Receiver!
        for (let b = 0; b < 46; b++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 55 + Math.random() * 175;
          state.lightSparks.push({
            x: rec.x,
            y: rec.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            r: 1.8 + Math.random() * 3.2,
            alpha: 1,
            rgb: b % 3 === 0 ? '255, 224, 128' : b % 2 === 0 ? '110, 255, 224' : '160, 246, 255',
            life: 1.0 + Math.random() * 1.1
          });
        }
      }
    } else if (pz.needsBothWarning && !rec.completed) {
      // Tease up to 24% so the player clearly sees sunlight hitting, yet knows both mirrors are needed
      rec.charge = G.lerp(rec.charge, 0.24, Math.min(1, dt * 4));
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
    if (hudEnergy) {
      hudEnergy.textContent = Math.round(state.puzzle.energyCollected) + ' kJ';
    }
    hudActive.textContent =
      state.selectedId.toUpperCase() + (state.precisionMode ? ' · FINE' : '');

    // Show exact tilt/aim angle in degrees for the active mechanism
    let activeRad = state.rig.aimAngle;
    if (state.selectedId === 'R1' || state.selectedId === 'R2') {
      const rf = state.reflectors.find(function (r) { return r.id === state.selectedId; });
      if (rf) activeRad = rf.angle;
    }
    const deg = (((activeRad * 180) / Math.PI + 180) % 360 + 360) % 360 - 180;
    hudAngle.textContent = deg.toFixed(1) + '\u00B0';

    // Sync live 3-step objective checklist
    const hasR1 = Boolean(beam && beam.reflectorsHit.has('R1'));
    const hasR2 = Boolean(beam && beam.reflectorsHit.has('R2'));
    const pz = state.puzzle;
    if (objR1) objR1.classList.toggle('done', hasR1 || pz.solved);
    if (objR2) objR2.classList.toggle('done', (hasR1 && hasR2) || pz.solved);
    if (objRec) objRec.classList.toggle('done', pz.solved);

    statusBanner.classList.remove('warn');
    if (pz.solved) {
      const def = N.LEVELS[state.levelId] || N.LEVELS[1];
      statusBanner.classList.add('visible');
      statusText.textContent =
        beam && beam.hitsReceiver && beam.reflectorsHit.size >= 2
          ? 'SUNLIGHT LOCKED · ' + Math.round((beam.deliveredFlux || 0) * 100) + '% FLUX'
          : 'LEVEL ' + state.levelId + ' COMPLETE · CONDUIT ENERGIZED';
      if (completeBackdrop) completeBackdrop.classList.add('visible');
      if (puzzleCompleteCard) {
        puzzleCompleteCard.classList.add('visible');
        if (pcBadge) pcBadge.textContent = 'LEVEL ' + state.levelId + ' COMPLETE';
        if (pcTitle) pcTitle.textContent = def.title + ' Energized';
        if (pcSubtitle) {
          pcSubtitle.textContent =
            state.levelId === 1
              ? 'Sunlight locked through both reflectors into the Solar Receiver.'
              : 'All abyssal trench conduits restored!';
        }
        if (pcUnlock) {
          pcUnlock.classList.toggle('visible', state.levelId === 1);
          if (pcUnlockText) {
            pcUnlockText.textContent = pz.justUnlockedLevel2
              ? 'LEVEL 2 UNLOCKED: THE ABYSSAL ARCH'
              : 'LEVEL 2 AVAILABLE: THE ABYSSAL ARCH';
          }
        }
        if (btnNextLevel) {
          btnNextLevel.textContent = state.levelId === 1 ? 'Next Level \u2192' : 'Play Level 1';
        }
        if (!countUpShown) {
          countUpShown = true;
          animateCompletionStats(pz.score, pz.energyCollected, pz.solveTime || 0, pz.stars);
        }
      }
      if (celebrationVignette) celebrationVignette.classList.add('visible');
    } else if (pz.needsBothWarning) {
      statusBanner.classList.add('visible', 'warn');
      statusText.textContent = 'ROUTE SUNLIGHT THROUGH BOTH R1 & R2';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (state.receiver.receiving) {
      statusBanner.classList.add('visible');
      const fluxPct = Math.round((beam.deliveredFlux || 0) * 100);
      statusText.textContent = 'CHARGING SOLAR RECEIVER · ' + fluxPct + '% FLUX';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else {
      statusBanner.classList.remove('visible');
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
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
  syncLevelChrome();
  // Kick off with a subtle welcome sonar ring from the submarine horizon
  state.sonarPulses.push({ x: state.submarine.x, y: state.submarine.y - 32, r: 30, maxR: 540, alpha: 0.42 });
  requestAnimationFrame(frame);
})(window);
