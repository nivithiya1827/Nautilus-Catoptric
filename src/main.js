(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');

  // HUD references
  const hudEyebrow = document.getElementById('hud-eyebrow');
  const hudLevelTitle = document.getElementById('hud-level-title');
  const hudDifficulty = document.getElementById('hud-difficulty');
  const btnLvl1 = document.getElementById('btn-lvl-1');
  const btnLvl2 = document.getElementById('btn-lvl-2');
  const btnLvl3 = document.getElementById('btn-lvl-3');
  const btnLvl4 = document.getElementById('btn-lvl-4');
  const btnLvl5 = document.getElementById('btn-lvl-5');
  const btnLvl6 = document.getElementById('btn-lvl-6');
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
  const pcReserve = document.getElementById('pc-reserve');
  const pcEnergy = document.getElementById('pc-energy');
  const pcTime = document.getElementById('pc-time');
  const pcRank = document.getElementById('pc-rank');
  const pcTier = document.getElementById('pc-tier');
  const evalEffBar = document.getElementById('eval-eff-bar');
  const evalTimeBar = document.getElementById('eval-time-bar');
  const evalRecvBar = document.getElementById('eval-recv-bar');
  const evalEffPct = document.getElementById('eval-eff-pct');
  const evalTimePct = document.getElementById('eval-time-pct');
  const evalRecvPct = document.getElementById('eval-recv-pct');
  const pcAchievements = document.getElementById('pc-achievements');
  const achBackdrop = document.getElementById('achievements-backdrop');
  const achModal = document.getElementById('achievements-modal');
  const achGrid = document.getElementById('ach-grid');
  const achCount = document.getElementById('ach-count');
  const btnAchCount = document.getElementById('btn-ach-count');
  const btnAchievements = document.getElementById('btn-achievements');
  const btnOpenAchPc = document.getElementById('btn-open-achievements-pc');
  const btnCloseAch = document.getElementById('btn-close-achievements');
  const celebrationVignette = document.getElementById('celebration-vignette');
  const pressureVignette = document.getElementById('pressure-vignette');
  const beamChainEl = document.getElementById('beam-chain');
  const dockPodsEl = document.getElementById('dock-pods');
  const batStatusEl = document.getElementById('bat-status');
  const hudBatteriesEl = document.getElementById('hud-batteries');
  const batFillA = document.getElementById('bat-fill-a');
  const batFillB = document.getElementById('bat-fill-b');
  const batPctA = document.getElementById('bat-pct-a');
  const batPctB = document.getElementById('bat-pct-b');
  const dashPipsEl = document.getElementById('dash-pips');
  const dashCountEl = document.getElementById('dash-count');
  const survivalRowEl = document.getElementById('survival-row');
  const survTimerEl = document.getElementById('surv-timer');
  const survDrainEl = document.getElementById('surv-drain');
  const sfBackdrop = document.getElementById('survival-fail-backdrop');
  const sfModal = document.getElementById('survival-fail-modal');
  const sfTime = document.getElementById('sf-time');
  const sfBest = document.getElementById('sf-best');
  const sfLevel = document.getElementById('sf-level');
  const btnSfExit = document.getElementById('btn-sf-exit');
  const btnSfRetry = document.getElementById('btn-sf-retry');
  const btnSurvival = document.getElementById('btn-survival');
  const gvBackdrop = document.getElementById('grand-victory-backdrop');
  const gvModal = document.getElementById('grand-victory-modal');
  const gvRank = document.getElementById('gv-rank');
  const gvTier = document.getElementById('gv-tier');
  const gvScore = document.getElementById('gv-score');
  const gvTime = document.getElementById('gv-time');
  const gvTrophies = document.getElementById('gv-trophies');
  const gvLevels = document.getElementById('gv-levels');
  const btnGvClose = document.getElementById('btn-gv-close');
  const btnGvReplay = document.getElementById('btn-gv-replay');
  const btnReplay = document.getElementById('btn-replay');
  const btnNextLevel = document.getElementById('btn-next-level');
  const btnAlign = document.getElementById('btn-align');
  const btnReset = document.getElementById('btn-reset');
  const btnAudio = document.getElementById('btn-audio');

  let countUpShown = false;
  let dockRefs = [];
  const lastTapTimes = Object.create(null);

  function totalBattery() {
    return state.battery.cellA + state.battery.cellB;
  }

  function consumeBattery(amount) {
    const bat = state.battery;
    let rem = amount;
    if (bat.cellA > 0) {
      const takeA = Math.min(bat.cellA, rem);
      bat.cellA -= takeA;
      rem -= takeA;
    }
    if (rem > 0 && bat.cellB > 0) {
      const takeB = Math.min(bat.cellB, rem);
      bat.cellB -= takeB;
      rem -= takeB;
    }
    bat.rechargeDelay = 1.15;
    if (totalBattery() <= 0.1) {
      bat.cellA = 0;
      bat.cellB = 0;
      bat.depleted = true;
    }
  }

  function rechargeBattery(amount) {
    const bat = state.battery;
    const maxTotal = bat.maxTotal || 200;
    const room = Math.max(0, maxTotal - totalBattery());
    let add = Math.min(amount, room);
    if (add <= 0) return;
    if (bat.cellB < 100) {
      const putB = Math.min(100 - bat.cellB, add);
      bat.cellB += putB;
      add -= putB;
    }
    if (add > 0 && bat.cellA < 100) {
      const putA = Math.min(100 - bat.cellA, add);
      bat.cellA += putA;
    }
    if (bat.depleted && totalBattery() >= 22) {
      bat.depleted = false;
    }
  }

  function triggerDash(dirX, dirY) {
    const bat = state.battery;
    const target =
      state.selectedId !== 'rig'
        ? state.reflectors.find(function (r) { return r.id === state.selectedId; }) || state.rig
        : state.rig;
    const isEmergency = target.hazardState === 'crushing' || state.depthHazardActive;
    const DASH_COST = isEmergency ? 38 : 30;
    if (
      bat.dashCooldown > 0 ||
      bat.depleted ||
      bat.dashCharges < 1 ||
      totalBattery() < 12
    ) {
      return false;
    }

    let dx = dirX;
    let dy = dirY;
    if (dx === 0 && dy === 0) {
      dx = Math.cos(state.rig.aimAngle);
      dy = Math.sin(state.rig.aimAngle);
    } else {
      const n = G.normalize(dx, dy);
      dx = n.x;
      dy = n.y;
    }

    consumeBattery(DASH_COST);
    bat.dashCharges = Math.max(0, bat.dashCharges - 1);
    bat.dashCooldown = 0.34;
    bat.dashTimer = 0.26;
    bat.shieldGrace = 0.35; // Brief hydro-shield grace for dodging out of crushing depth zones
    target.vx += dx * 680;
    target.vy += dy * 680;
    state.autoAlignActive = false;

    state.dashRings.push({
      x: target.x,
      y: target.y,
      r: 18,
      maxR: 98,
      alpha: 0.92
    });
    for (let i = 0; i < 12; i++) {
      state.thrusterBubbles.push({
        x: target.x - dx * 18 + (Math.random() - 0.5) * 16,
        y: target.y - dy * 18 + (Math.random() - 0.5) * 16,
        vx: -dx * (90 + Math.random() * 80) + (Math.random() - 0.5) * 40,
        vy: -dy * (90 + Math.random() * 80) + (Math.random() - 0.5) * 40,
        r: 2.0 + Math.random() * 3.4,
        alpha: 0.78
      });
    }
    return true;
  }

  function tryDashToPad(wx, wy) {
    const pads = state.reflectorPads || [];
    if (!pads.length || state.selectedId === 'rig') return false;
    const bat = state.battery;
    if (bat.depleted || bat.dashCharges < 1 || totalBattery() < 10) return false;
    const refl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
    if (!refl) return false;

    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (Math.hypot(wx - p.x, wy - p.y) <= 34) {
        const destX = p.x;
        const destY = p.y - 148;
        const dist = Math.hypot(destX - refl.x, destY - refl.y);
        const isEmergency = refl.hazardState === 'crushing' || state.depthHazardActive;
        const cost = G.clamp((isEmergency ? 24 : 18) + dist * 0.058, 20, 44);
        consumeBattery(cost);
        bat.dashCharges = Math.max(0, bat.dashCharges - 1);
        bat.dashTimer = 0.28;
        bat.shieldGrace = 0.35;
        state.autoAlignActive = false;

        // Leave cyan slipstream ghost behind before rapid snap
        state.dashTrails.push({
          x: refl.x,
          y: refl.y,
          angle: refl.angle,
          halfLen: refl.halfLength,
          kind: 'reflector',
          alpha: 0.72
        });
        refl.targetX = destX;
        refl.targetY = destY;
        refl.x = G.lerp(refl.x, destX, 0.55);
        refl.y = G.lerp(refl.y, destY, 0.55);
        state.dashRings.push({ x: destX, y: destY, r: 14, maxR: 88, alpha: 0.85 });
        return true;
      }
    }
    return false;
  }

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
    xform = N.computeViewportTransform(viewW, viewH, state.worldW, state.worldH);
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
    if (isRightButton && state.selectedId !== 'rig') {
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

    // Clicking a brass pad while a reflector is selected triggers a Rapid Reposition Dash!
    if (!isRightButton && tryDashToPad(pt.x, pt.y)) {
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
          if (refl.locked) return;
          const ptrAngle = Math.atan2(pt.y - refl.y, pt.x - refl.x);
          const nextAngle = ptrAngle + (state.drag.angleOffset || 0);
          if (state.precisionMode) {
            // Ultra-fine angular drag damping when holding Shift
            refl.targetAngle = G.lerpAngle(refl.targetAngle, nextAngle, 0.2);
          } else {
            refl.targetAngle = nextAngle;
          }
          refl.angVel = 0;
        } else if (state.drag.mode === 'move') {
          const tx = G.clamp(pt.x + state.drag.offsetX, 155, (state.worldW || 1280) - 165);
          const ty = G.clamp(pt.y + state.drag.offsetY, 75, (state.worldH || 720) - 205);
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
    const fineScale = state.precisionMode ? 0.14 : 1.0;
    const delta = Math.sign(e.deltaY) * 0.065 * fineScale;
    // Rotate hovered reflector, or selected reflector, or rig turret
    let targetRefl = null;
    if (state.hovered && (state.hovered.type === 'reflector' || state.hovered.type === 'handle')) {
      targetRefl = state.hovered.reflector;
      state.selectedId = targetRefl.id;
    } else if (state.selectedId !== 'rig') {
      targetRefl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
    }

    state.autoAlignActive = false;
    if (targetRefl) {
      if (targetRefl.locked) return;
      targetRefl.targetAngle += delta;
    } else {
      state.rig.targetAimAngle += delta;
    }
  }

  function onKeyDown(e) {
    const code = e.code;
    const isRepeat = e.repeat;
    keys[code] = true;

    if (
      code === 'ArrowUp' || code === 'ArrowDown' ||
      code === 'ArrowLeft' || code === 'ArrowRight' ||
      code === 'Space' || code === 'Tab'
    ) {
      e.preventDefault();
    }

    // Double-tap movement key to trigger Hydro-Dash burst
    const dirMap = {
      KeyA: [-1, 0], ArrowLeft: [-1, 0],
      KeyD: [1, 0], ArrowRight: [1, 0],
      KeyW: [0, -1], ArrowUp: [0, -1],
      KeyS: [0, 1], ArrowDown: [0, 1]
    };
    if (!isRepeat && dirMap[code]) {
      const now = performance.now();
      const prev = lastTapTimes[code] || 0;
      if (now - prev < 250) {
        triggerDash(dirMap[code][0], dirMap[code][1]);
        lastTapTimes[code] = 0;
      } else {
        lastTapTimes[code] = now;
      }
    }

    if (!isRepeat && (code === 'KeyX' || code === 'ControlLeft' || code === 'ControlRight')) {
      let mx = 0, my = 0;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;
      if (keys.KeyW || keys.ArrowUp) my -= 1;
      if (keys.KeyS || keys.ArrowDown) my += 1;
      triggerDash(mx, my);
    }

    if (code === 'Digit1') {
      state.selectedId = 'R1';
    } else if (code === 'Digit2') {
      state.selectedId = 'R2';
    } else if (code === 'Digit3' && state.reflectors.length >= 3) {
      state.selectedId = 'R3';
    } else if (code === 'Digit4' && state.reflectors.length >= 4) {
      state.selectedId = 'R4';
    } else if (code === 'Digit5' && state.reflectors.length >= 5) {
      state.selectedId = 'R5';
    } else if (code === 'Digit6' && state.reflectors.length >= 6) {
      state.selectedId = 'R6';
    } else if (code === 'Digit0' || code === 'Escape') {
      state.selectedId = 'rig';
    } else if (code === 'Tab') {
      const order = ['rig'].concat(state.reflectors.map(function (r) { return r.id; }));
      const next = (order.indexOf(state.selectedId) + 1) % order.length;
      state.selectedId = order[next];
    } else if (code === 'KeyP') {
      // Toggle precision angle-lock on the currently selected reflector
      if (state.selectedId !== 'rig') {
        const refl = state.reflectors.find(function (r) { return r.id === state.selectedId; });
        if (refl) {
          refl.locked = !refl.locked;
          refl.angVel = 0;
        }
      }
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

  function normalizeDeg(rad) {
    return (((rad * 180) / Math.PI + 180) % 360 + 360) % 360 - 180;
  }

  function buildReflectorDock() {
    if (!dockPodsEl) return;
    dockPodsEl.innerHTML = '';
    dockRefs = [];
    const keyLabels = { R1: 'Q/E', R2: 'Z/C', R3: '[/]', R4: 'U/O', R5: 'J/L', R6: 'I/K' };

    state.reflectors.forEach(function (refl) {
      const pod = document.createElement('div');
      pod.className = 'refl-pod';

      const top = document.createElement('div');
      top.className = 'pod-top';

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'pod-select';
      selectBtn.title = 'Select ' + refl.id + ' for WASD movement';
      const dot = document.createElement('span');
      dot.className = 'pod-dot';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = refl.splitter ? refl.label + ' SPLIT' : refl.label;
      selectBtn.appendChild(dot);
      selectBtn.appendChild(nameSpan);
      selectBtn.addEventListener('click', function () {
        state.selectedId = refl.id;
      });

      const keyTag = document.createElement('span');
      keyTag.className = 'pod-keys';
      keyTag.textContent = keyLabels[refl.id] || 'Q/E';

      const degEl = document.createElement('span');
      degEl.className = 'pod-deg';
      degEl.textContent = normalizeDeg(refl.angle).toFixed(1) + '\u00B0';

      top.appendChild(selectBtn);
      top.appendChild(keyTag);
      top.appendChild(degEl);

      const controls = document.createElement('div');
      controls.className = 'pod-controls';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'pod-nudge';
      minusBtn.textContent = '\u2212';
      minusBtn.title = 'Tilt ' + refl.id + ' counter-clockwise (Shift: 0.1\u00B0)';
      minusBtn.addEventListener('click', function () {
        if (refl.locked) return;
        const step = state.precisionMode ? 0.001745 : 0.008727; // 0.1° fine / 0.5° step
        state.autoAlignActive = false;
        refl.angVel = 0;
        refl.targetAngle -= step;
      });

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'pod-slider';
      slider.min = '-180';
      slider.max = '180';
      slider.step = '0.1';
      slider.value = normalizeDeg(refl.angle).toFixed(1);
      slider.setAttribute('aria-label', 'Rotate reflector ' + refl.id);
      slider.addEventListener('input', function () {
        if (refl.locked) {
          slider.value = normalizeDeg(refl.angle).toFixed(1);
          return;
        }
        state.autoAlignActive = false;
        state.selectedId = refl.id;
        refl.angVel = 0;
        refl.targetAngle = (parseFloat(slider.value) * Math.PI) / 180;
      });

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'pod-nudge';
      plusBtn.textContent = '+';
      plusBtn.title = 'Tilt ' + refl.id + ' clockwise (Shift: 0.1\u00B0)';
      plusBtn.addEventListener('click', function () {
        if (refl.locked) return;
        const step = state.precisionMode ? 0.001745 : 0.008727; // 0.1° fine / 0.5° step
        state.autoAlignActive = false;
        refl.angVel = 0;
        refl.targetAngle += step;
      });

      const lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.className = 'pod-lock';
      lockBtn.textContent = refl.locked ? '\uD83D\uDD12' : '\uD83D\uDD13';
      lockBtn.title = 'Lock/unlock ' + refl.id + ' angle (P)';
      lockBtn.addEventListener('click', function () {
        state.selectedId = refl.id;
        refl.locked = !refl.locked;
        refl.angVel = 0;
      });

      controls.appendChild(minusBtn);
      controls.appendChild(slider);
      controls.appendChild(plusBtn);
      controls.appendChild(lockBtn);

      pod.appendChild(top);
      pod.appendChild(controls);
      dockPodsEl.appendChild(pod);

      dockRefs.push({ id: refl.id, pod: pod, degEl: degEl, slider: slider, lockBtn: lockBtn });
    });
  }

  function renderAchievementsModal() {
    const list = N.ACHIEVEMENTS || [];
    const earned = state.achievements || [];
    if (achCount) achCount.textContent = earned.length + ' / ' + list.length;
    if (btnAchCount) btnAchCount.textContent = earned.length + '/' + list.length;
    if (!achGrid) return;
    achGrid.innerHTML = '';
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const has = earned.indexOf(a.id) !== -1;
      const card = document.createElement('div');
      card.className = 'ach-card' + (has ? ' earned' : '');
      card.innerHTML =
        '<div class="ach-icon">' + a.icon + '</div>' +
        '<div class="ach-body">' +
          '<div class="ach-name">' + a.title + '</div>' +
          '<div class="ach-desc">' + a.desc + '</div>' +
        '</div>' +
        '<div class="ach-state">' + (has ? 'UNLOCKED' : 'LOCKED') + '</div>';
      achGrid.appendChild(card);
    }
  }

  function openAchievementsModal() {
    renderAchievementsModal();
    if (achBackdrop) achBackdrop.classList.add('visible');
    if (achModal) achModal.classList.add('visible');
  }

  function closeAchievementsModal() {
    if (achBackdrop) achBackdrop.classList.remove('visible');
    if (achModal) achModal.classList.remove('visible');
  }

  if (btnAchievements) btnAchievements.addEventListener('click', openAchievementsModal);
  if (btnOpenAchPc) btnOpenAchPc.addEventListener('click', openAchievementsModal);
  if (btnCloseAch) btnCloseAch.addEventListener('click', closeAchievementsModal);
  if (achBackdrop) achBackdrop.addEventListener('click', closeAchievementsModal);

  function syncLevelChrome() {
    const def = N.LEVELS[state.levelId] || N.LEVELS[1];
    if (hudEyebrow) hudEyebrow.textContent = def.eyebrow;
    if (hudLevelTitle) hudLevelTitle.textContent = def.title;
    if (hudDifficulty) {
      const diff = (def.difficulty || 'BEGINNER').toLowerCase();
      hudDifficulty.textContent = def.difficulty || 'BEGINNER';
      hudDifficulty.className = 'diff-badge ' + diff;
    }
    if (objR1Text) objR1Text.innerHTML = def.objectives[0];
    if (objR2Text) objR2Text.innerHTML = def.objectives[1];
    if (objRecText) objRecText.innerHTML = def.objectives[2];
    buildReflectorDock();
    renderAchievementsModal();

    const l2Unlocked = state.maxUnlockedLevel >= 2;
    const l3Unlocked = state.maxUnlockedLevel >= 3;
    const l4Unlocked = state.maxUnlockedLevel >= 4;
    const l5Unlocked = state.maxUnlockedLevel >= 5;
    const l6Unlocked = state.maxUnlockedLevel >= 6;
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
    if (btnLvl3) {
      btnLvl3.classList.toggle('active', state.levelId === 3);
      btnLvl3.classList.toggle('locked', !l3Unlocked);
      btnLvl3.setAttribute('aria-disabled', l3Unlocked ? 'false' : 'true');
      btnLvl3.textContent = l3Unlocked ? 'L3' : '\uD83D\uDD12 L3';
      btnLvl3.title = l3Unlocked
        ? 'Level 3: The Twin Basins (3 Reflectors, 2 Receivers)'
        : 'Complete Level 2 to unlock Level 3';
    }
    if (btnLvl4) {
      btnLvl4.classList.toggle('active', state.levelId === 4);
      btnLvl4.classList.toggle('locked', !l4Unlocked);
      btnLvl4.setAttribute('aria-disabled', l4Unlocked ? 'false' : 'true');
      btnLvl4.textContent = l4Unlocked ? 'L4' : '\uD83D\uDD12 L4';
      btnLvl4.title = l4Unlocked
        ? 'Level 4: The Hadal Trinity (3 Reflectors, 3 Receivers)'
        : 'Complete Level 3 to unlock Level 4';
    }
    if (btnLvl5) {
      btnLvl5.classList.toggle('active', state.levelId === 5);
      btnLvl5.classList.toggle('locked', !l5Unlocked);
      btnLvl5.setAttribute('aria-disabled', l5Unlocked ? 'false' : 'true');
      btnLvl5.textContent = l5Unlocked ? 'L5' : '\uD83D\uDD12 L5';
      btnLvl5.title = l5Unlocked
        ? 'Level 5: The Abyssal Labyrinth (5 Reflectors, 3 Receivers)'
        : 'Complete Level 4 to unlock Level 5';
    }
    if (btnLvl6) {
      btnLvl6.classList.toggle('active', state.levelId === 6);
      btnLvl6.classList.toggle('locked', !l6Unlocked);
      btnLvl6.setAttribute('aria-disabled', l6Unlocked ? 'false' : 'true');
      btnLvl6.textContent = l6Unlocked ? 'L6' : '\uD83D\uDD12 L6';
      btnLvl6.title = l6Unlocked
        ? 'Final Level 6: The Hadal Citadel (6 Reflectors, 4 Receivers)'
        : 'Complete all Level 4 objectives to unlock the Final Level';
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

  if (btnLvl3) {
    btnLvl3.addEventListener('click', function () {
      if (state.maxUnlockedLevel >= 3) {
        switchLevel(3);
      } else {
        btnLvl3.classList.remove('shake');
        void btnLvl3.offsetWidth;
        btnLvl3.classList.add('shake');
      }
    });
  }

  if (btnLvl4) {
    btnLvl4.addEventListener('click', function () {
      if (state.maxUnlockedLevel >= 4) {
        switchLevel(4);
      } else {
        btnLvl4.classList.remove('shake');
        void btnLvl4.offsetWidth;
        btnLvl4.classList.add('shake');
      }
    });
  }

  if (btnLvl5) {
    btnLvl5.addEventListener('click', function () {
      if (state.maxUnlockedLevel >= 5) {
        switchLevel(5);
      } else {
        btnLvl5.classList.remove('shake');
        void btnLvl5.offsetWidth;
        btnLvl5.classList.add('shake');
      }
    });
  }

  if (btnLvl6) {
    btnLvl6.addEventListener('click', function () {
      if (state.maxUnlockedLevel >= 6) {
        switchLevel(6);
      } else {
        btnLvl6.classList.remove('shake');
        void btnLvl6.offsetWidth;
        btnLvl6.classList.add('shake');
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

  function closeGrandVictory() {
    if (gvBackdrop) gvBackdrop.classList.remove('visible');
    if (gvModal) gvModal.classList.remove('visible');
  }

  function openGrandVictory() {
    const rankScore = { C: 1, B: 2, A: 3, S: 4 };
    let totalScore = 0;
    let totalTime = 0;
    let gradeSum = 0;
    let gradeCount = 0;

    if (gvLevels) gvLevels.innerHTML = '';
    for (let lvl = 1; lvl <= 6; lvl++) {
      const s = Number(state.bestScores[lvl] || 0);
      const t = Number(state.bestTimes[lvl] || 0);
      const g = state.bestGrades[lvl] || '—';
      totalScore += s;
      totalTime += t;
      if (rankScore[g]) {
        gradeSum += rankScore[g];
        gradeCount += 1;
      }
      if (gvLevels) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gv-level-btn';
        b.innerHTML =
          '<strong>LEVEL ' + lvl + '</strong>' +
          '<span class="gv-grade">RANK ' + g + '</span>' +
          '<span>' + (s > 0 ? s.toLocaleString() : '—') + '</span>';
        (function (targetLvl) {
          b.addEventListener('click', function () {
            closeGrandVictory();
            switchLevel(targetLvl);
          });
        })(lvl);
        gvLevels.appendChild(b);
      }
    }

    const avg = gradeCount > 0 ? gradeSum / gradeCount : 4;
    const overall = avg >= 3.5 ? 'S' : avg >= 2.75 ? 'A' : avg >= 1.75 ? 'B' : 'C';
    const overallTier =
      overall === 'S'
        ? 'ABYSSAL MASTERWORK'
        : overall === 'A'
          ? 'PRIME NAVIGATOR'
          : overall === 'B'
            ? 'STEADY VOYAGER'
            : 'TRENCH EXPLORER';

    if (gvRank) {
      gvRank.textContent = overall;
      gvRank.className = 'pc-rank rank-' + overall.toLowerCase();
    }
    if (gvTier) gvTier.textContent = overallTier;
    if (gvScore) gvScore.textContent = totalScore.toLocaleString();
    if (gvTime) gvTime.textContent = totalTime.toFixed(1) + 's';
    if (gvTrophies) {
      gvTrophies.textContent = state.achievements.length + ' / ' + (N.ACHIEVEMENTS ? N.ACHIEVEMENTS.length : 9);
    }

    if (gvBackdrop) gvBackdrop.classList.add('visible');
    if (gvModal) gvModal.classList.add('visible');
    audio.playGrandVictoryFanfare();
  }

  if (btnGvClose) btnGvClose.addEventListener('click', closeGrandVictory);
  if (gvBackdrop) gvBackdrop.addEventListener('click', closeGrandVictory);
  if (btnGvReplay) {
    btnGvReplay.addEventListener('click', function () {
      closeGrandVictory();
      switchLevel(1);
    });
  }

  if (btnNextLevel) {
    btnNextLevel.addEventListener('click', function () {
      if (state.levelId < 6) {
        switchLevel(state.levelId + 1);
      } else {
        openGrandVictory();
      }
    });
  }

  function syncSurvivalButton() {
    if (!btnSurvival) return;
    btnSurvival.setAttribute('aria-pressed', state.survivalMode ? 'true' : 'false');
    btnSurvival.textContent = state.survivalMode ? 'Survival: On' : 'Survival: Off';
    if (survivalRowEl) survivalRowEl.hidden = !state.survivalMode;
  }

  function setSurvivalMode(enabled) {
    state.survivalMode = Boolean(enabled);
    countUpShown = false;
    N.resetSceneEntities(state);
    syncLevelChrome();
    syncSurvivalButton();
  }

  if (btnSurvival) {
    btnSurvival.addEventListener('click', function () {
      setSurvivalMode(!state.survivalMode);
    });
  }

  if (btnSfRetry) {
    btnSfRetry.addEventListener('click', function () {
      setSurvivalMode(true);
    });
  }

  if (btnSfExit) {
    btnSfExit.addEventListener('click', function () {
      setSurvivalMode(false);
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
    if (state.survivalFailed) {
      // Freeze gameplay while blackout dialog is showing
      return;
    }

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

    const ww = state.worldW || 1280;
    const wh = state.worldH || 720;
    const rig = state.rig;
    const activeRefl =
      state.selectedId !== 'rig'
        ? state.reflectors.find(function (r) { return r.id === state.selectedId; })
        : null;

    // High-speed movement boost (Hold F) powered by the dual-battery reserve
    const bat = state.battery;
    const levelDef = N.LEVELS[state.levelId] || N.LEVELS[1];
    const strategicBat = Boolean(levelDef.strategicBattery);
    const maxBatTotal = bat.maxTotal || 200;
    bat.dashCooldown = Math.max(0, bat.dashCooldown - dt);
    bat.dashTimer = Math.max(0, bat.dashTimer - dt);
    bat.shieldGrace = Math.max(0, bat.shieldGrace - dt);

    // Regenerate dash charges outside crushing depth zones (faster with active solar light!)
    if (!state.depthHazardActive && bat.dashCharges < bat.dashMaxCharges) {
      const solarLit = Boolean(state.beam && (state.beam.reflectorsHit.size > 0 || state.beam.hitsReceiver));
      const regenDur = solarLit ? 1.65 : 2.6;
      bat.dashRegenTimer += dt;
      if (bat.dashRegenTimer >= regenDur) {
        bat.dashRegenTimer = 0;
        bat.dashCharges = Math.min(bat.dashMaxCharges, bat.dashCharges + 1);
      }
    } else if (state.depthHazardActive) {
      bat.dashRegenTimer = Math.max(0, bat.dashRegenTimer - dt * 0.5);
    }
    const wantsBoost = Boolean(keys.KeyF) && (moveX !== 0 || moveY !== 0) && !state.precisionMode;
    bat.boosting = wantsBoost && !bat.depleted && totalBattery() > 0;
    const speedBoostMult = bat.boosting ? 1.95 : bat.depleted ? 0.62 : 1.0;

    if (bat.boosting) {
      consumeBattery((activeRefl ? 36 : 32) * dt);
      bat.recharging = false;
    } else if (state.survivalMode && !state.puzzle.solved) {
      // Rapid continuous dual-battery drain that escalates under abyssal survival pressure!
      state.survivalTime += dt;
      const baseDrain = Math.min(22, 8.5 + state.survivalTime * 0.25);
      const beamCoord = state.beam ? (state.beam.coordinatedCount || 0) : 0;
      const recHits = state.beam ? (state.beam.receiversHitCount || 0) : 0;
      const solarSiphon = beamCoord * 4.5 + recHits * 8.0;
      const netRate = solarSiphon - baseDrain;
      state.survivalDrainRate = Math.max(0, -netRate);

      if (netRate < 0) {
        consumeBattery(-netRate * dt);
        bat.recharging = false;
      } else {
        rechargeBattery(netRate * dt);
        bat.recharging = true;
      }

      if (totalBattery() <= 0.1 && !state.survivalFailed) {
        state.survivalFailed = true;
        if (state.survivalTime > state.survivalBest) {
          state.survivalBest = state.survivalTime;
          N.saveBestSurvival(state.survivalBest);
        }
      }
    } else {
      bat.rechargeDelay = Math.max(0, bat.rechargeDelay - dt);
      if (bat.rechargeDelay <= 0 && totalBattery() < maxBatTotal) {
        // Faster solar trickle recharge when sunlight is actively hitting mirrors or receivers!
        const solarActive = Boolean(state.beam && (state.beam.reflectorsHit.size > 0 || state.beam.hitsReceiver));
        const baseRate = levelDef.requireSolarForRecharge ? 0 : (strategicBat ? 5.0 : 7.5);
        const solarRate = strategicBat ? 14.0 : 16.0;
        const rate = solarActive ? solarRate : baseRate;
        if (rate > 0) {
          rechargeBattery(rate * dt);
          bat.recharging = true;
        } else {
          bat.recharging = false;
        }
      } else {
        bat.recharging = false;
      }
    }

    // Subtle abyssal cross-current on harder levels (Levels 4–6)
    const driftCurrent = levelDef.driftCurrent || 0;
    if (driftCurrent > 0 && !state.puzzle.solved) {
      const surge = Math.sin(state.time * 0.65) * driftCurrent;
      rig.vx += surge * dt;
    }

    // 1. Player-controlled Catoptric Rig physics (buoyant inertia & drag)
    const rigMoveX = activeRefl ? 0 : moveX;
    const rigMoveY = activeRefl ? 0 : moveY;

    const rigAccel = 470 * fineFactor * speedBoostMult;
    rig.vx += rigMoveX * rigAccel * dt;
    rig.vy += rigMoveY * rigAccel * dt;

    // Hydrodynamic drag
    const damping = Math.exp(-3.6 * dt);
    rig.vx *= damping;
    rig.vy *= damping;

    rig.x += rig.vx * dt;
    rig.y += rig.vy * dt;

    // Clamp inside visible abyssal canyon
    rig.x = G.clamp(rig.x, 128, ww - 148);
    rig.y = G.clamp(rig.y, 76, wh - 160);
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
        // In Strategic Battery mode, dragging a reflector consumes battery proportionally to distance
        const prevX = r.x;
        const prevY = r.y;
        const canMove = !strategicBat || (!bat.depleted && totalBattery() > 0);
        if (canMove) {
          const follow = Math.min(1, dt * 19);
          r.vx = (r.targetX - r.x) * 8;
          r.vy = (r.targetY - r.y) * 8;
          r.x = G.lerp(r.x, r.targetX, follow);
          r.y = G.lerp(r.y, r.targetY, follow);
          if (strategicBat) {
            const moved = Math.hypot(r.x - prevX, r.y - prevY);
            if (moved > 0.25) consumeBattery(moved * 0.085);
          }
        } else {
          r.vx = 0;
          r.vy = 0;
          r.targetX = r.x;
          r.targetY = r.y;
        }
        r.thrustDirX = 0;
        r.thrustDirY = 0;
      } else {
        const isKeyboardActive = activeRefl && activeRefl.id === r.id;
        const canMoveKey = !strategicBat || (!bat.depleted && totalBattery() > 0);
        const rmx = isKeyboardActive && canMoveKey ? moveX : 0;
        const rmy = isKeyboardActive && canMoveKey ? moveY : 0;
        if (strategicBat && (rmx !== 0 || rmy !== 0) && !bat.boosting) {
          consumeBattery(14 * dt);
        }
        const rAccel = 640 * fineFactor * speedBoostMult;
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

      r.x = G.clamp(r.x, 155, ww - 170);
      r.y = G.clamp(r.y, 75, wh - 205);
      const rc = { x: r.x, y: r.y, radius: 44 };
      G.resolveCircleAgainstPolygons(rc, state.colliders);
      r.x = rc.x;
      r.y = rc.y;
    }

    // Soft separation so all reflectors and rig never stack awkwardly
    for (let i = 0; i < state.reflectors.length; i++) {
      for (let j = i + 1; j < state.reflectors.length; j++) {
        separateCirclePair(state.reflectors[i], state.reflectors[j], 118);
      }
      separateCirclePair(rig, state.reflectors[i], 86);
      const r = state.reflectors[i];
      r.x = G.clamp(r.x, 155, ww - 170);
      r.y = G.clamp(r.y, 75, wh - 205);
      const rc = { x: r.x, y: r.y, radius: 44 };
      G.resolveCircleAgainstPolygons(rc, state.colliders);
      r.x = rc.x;
      r.y = rc.y;
    }
    rig.x = G.clamp(rig.x, 128, ww - 148);
    rig.y = G.clamp(rig.y, 76, wh - 160);
    G.resolveCircleAgainstPolygons(rig, state.colliders);

    // 3. Independent inertia-based keyboard rotation for EVERY reflector simultaneously!
    //    Q/E -> R1   |   Z/C -> R2   |   [/] -> R3 (or Rig turret if fewer than 3 reflectors)
    const rotAccel = 6.2 * fineFactor;
    const rotDamp = Math.exp(-5.8 * dt);

    const r1 = state.reflectors[0];
    const r2 = state.reflectors[1];
    const r3 = state.reflectors[2];
    const r4 = state.reflectors[3];
    const r5 = state.reflectors[4];
    const r6 = state.reflectors[5];

    const r1Input = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0);
    const r2Input = (keys.KeyC ? 1 : 0) - (keys.KeyZ ? 1 : 0);
    const r3Input = (keys.BracketRight ? 1 : 0) - (keys.BracketLeft ? 1 : 0);
    const r4Input = (keys.KeyO ? 1 : 0) - (keys.KeyU ? 1 : 0);
    const r5Input = (keys.KeyL ? 1 : 0) - (keys.KeyJ ? 1 : 0);
    const r6Input = (keys.KeyK ? 1 : 0) - (keys.KeyI ? 1 : 0);

    if (r1 && !r1.locked && r1Input !== 0) {
      state.autoAlignActive = false;
      r1.angVel += r1Input * rotAccel * dt;
    }
    if (r2 && !r2.locked && r2Input !== 0) {
      state.autoAlignActive = false;
      r2.angVel += r2Input * rotAccel * dt;
    }
    if (r3Input !== 0) {
      state.autoAlignActive = false;
      if (r3 && !r3.locked) {
        r3.angVel += r3Input * rotAccel * dt;
      } else if (!r3) {
        rig.angVel += r3Input * rotAccel * dt;
      }
    }
    if (r4 && !r4.locked && r4Input !== 0) {
      state.autoAlignActive = false;
      r4.angVel += r4Input * rotAccel * dt;
    }
    if (r5 && !r5.locked && r5Input !== 0) {
      state.autoAlignActive = false;
      r5.angVel += r5Input * rotAccel * dt;
    }
    if (r6 && !r6.locked && r6Input !== 0) {
      state.autoAlignActive = false;
      r6.angVel += r6Input * rotAccel * dt;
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

    // Update moving underwater ballast obstacles BEFORE ray-tracing so beam hits stay exact
    const obstacles = state.movingObstacles || [];
    const obsSpeedMult = state.survivalMode ? 1.42 : 1.0;
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      ob.x = ob.baseX + Math.sin(state.time * ob.speed * obsSpeedMult + ob.phase) * (ob.ampX || 0);
      ob.y = ob.baseY + Math.sin(state.time * ob.speed * obsSpeedMult + ob.phase) * (ob.ampY || 0);
      ob.blocking = false;
    }

    // 3. Exact 2D ray-cast & double-sided catoptric reflection trace
    const beam = G.traceSolarBeam(state, 8);
    state.beam = beam;

    // Mark which moving obstacles are actively intercepting sunlight this frame
    for (let i = 0; i < beam.segments.length; i++) {
      const seg = beam.segments[i];
      if (seg.hitKind === 'obstacle') {
        for (let oi = 0; oi < obstacles.length; oi++) {
          const ob = obstacles[oi];
          if (
            seg.x2 >= ob.x - ob.w * 0.5 - 3 &&
            seg.x2 <= ob.x + ob.w * 0.5 + 3 &&
            seg.y2 >= ob.y - ob.h * 0.5 - 3 &&
            seg.y2 <= ob.y + ob.h * 0.5 + 3
          ) {
            ob.blocking = true;
          }
        }
      }
    }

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
      } else if ((seg.hitKind === 'rock' || seg.hitKind === 'obstacle') && Math.random() < (seg.hitKind === 'obstacle' ? 0.36 : 0.16)) {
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

    // 4. Multi-receiver Strategic Puzzle Progression (requires concentrated sunlight + battery balance)
    const receivers = state.receivers && state.receivers.length ? state.receivers : [state.receiver];
    const pz = state.puzzle;
    const def = N.LEVELS[state.levelId] || N.LEVELS[1];
    const reqRefls = def.requiredReflectors || 2;
    const minFlux = def.minFlux || 0;
    const reflCount = beam.reflectorsHit.size;
    const coordCount = beam.coordinatedCount !== undefined ? beam.coordinatedCount : reflCount;
    const allRecsHit = beam.allReceiversHit;

    let anyLowFlux = false;
    let allConcentrated = allRecsHit;
    for (let i = 0; i < receivers.length; i++) {
      const rObj = receivers[i];
      const hitInfo = beam.receiverHits && beam.receiverHits[rObj.id];
      const concentrated = Boolean(hitInfo && hitInfo.flux >= minFlux);
      if (hitInfo && minFlux > 0 && hitInfo.flux < minFlux) anyLowFlux = true;
      if (!concentrated) allConcentrated = false;
    }

    const validPuzzleHit = allConcentrated && coordCount >= reqRefls;
    const minBatPct = def.minBatteryPct || 0;
    const reservePct = Math.round((totalBattery() / 200) * 100);
    const hasEnoughBattery = reservePct >= minBatPct;
    pz.lowFluxWarning = anyLowFlux;
    pz.needsBothWarning = beam.hitsReceiver && !anyLowFlux && (!allRecsHit || reflCount < reqRefls);
    pz.lowReserveWarning = validPuzzleHit && !hasEnoughBattery && !pz.solved;

    if (!pz.solved) {
      pz.elapsed += dt;
    }
    if (pz.celebrateFlash > 0) {
      pz.celebrateFlash = Math.max(0, pz.celebrateFlash - dt);
    }

    let avgCharge = 0;
    for (let i = 0; i < receivers.length; i++) {
      const rObj = receivers[i];
      const hitInfo = beam.receiverHits && beam.receiverHits[rObj.id];
      rObj.receiving = Boolean(hitInfo);
      const concentrated = Boolean(hitInfo && hitInfo.flux >= minFlux);

      if (concentrated && reflCount >= reqRefls) {
        const cap = hasEnoughBattery ? 1 : 0.96;
        rObj.charge = G.clamp(rObj.charge + 0.54 * dt, 0, cap);
      } else if (hitInfo && !concentrated && !pz.solved) {
        // Low-flux hit teases charge at 38% until player repositions reflectors closer
        rObj.charge = G.lerp(rObj.charge, 0.38, Math.min(1, dt * 4));
      } else if (rObj.receiving && !pz.solved) {
        rObj.charge = G.lerp(rObj.charge, 0.24, Math.min(1, dt * 4));
      } else if (!pz.solved) {
        rObj.charge = G.clamp(rObj.charge - 0.14 * dt, 0, 1);
      }
      rObj.petalAngle += dt * (rObj.receiving ? 1.4 : pz.solved ? 0.55 : 0.18);
      if (pz.solved) rObj.completed = true;
      avgCharge += rObj.charge;
    }
    avgCharge /= receivers.length;

    if (!pz.solved && avgCharge > 0) {
      const fluxRate = 0.65 + (beam.deliveredFlux || 0.5) * 0.8;
      pz.energyCollected = Math.min(
        pz.energyTarget,
        Math.max(pz.energyCollected, avgCharge * pz.energyTarget * (0.85 + 0.15 * fluxRate))
      );
    }

    const core = state.energyCore;
    let coreReadyToFinish = true;
    if (core && core.active) {
      const wasUnlocked = core.unlocked;
      core.unlocked = validPuzzleHit;
      core.angle += dt * (core.completed ? 1.8 : core.unlocked ? 2.4 : 0.35);

      if (core.unlocked && !wasUnlocked && !pz.solved) {
        audio.playMirrorLock(4);
        state.sonarPulses.push({ x: core.x, y: core.y, r: 28, maxR: 680, alpha: 0.9 });
      }

      if (core.unlocked && !pz.zoneBreached && hasEnoughBattery && !pz.solved) {
        core.charge = G.clamp(core.charge + 0.48 * dt, 0, 1);
      } else if (!pz.solved) {
        core.charge = G.clamp(core.charge - 0.16 * dt, 0, 1);
      }
      coreReadyToFinish = core.charge >= 0.995;
      if (pz.solved) {
        core.completed = true;
        core.charge = 1;
      }
    }

    if (validPuzzleHit && hasEnoughBattery && !pz.zoneBreached && avgCharge >= 0.995 && coreReadyToFinish && !pz.solved) {
      for (let i = 0; i < receivers.length; i++) {
        receivers[i].charge = 1;
        receivers[i].completed = true;
      }
      pz.solved = true;
      pz.solveTime = pz.elapsed;
      pz.solvedFlux = beam.deliveredFlux || 0;
      pz.solvedReservePct = reservePct;
      pz.energyCollected = Math.round(
        pz.energyTarget * (0.75 + 0.45 * pz.solvedFlux)
      );
      const speedBonus = Math.round(Math.max(0, def.parTime * 1.8 - pz.solveTime) * 18);
      const fluxBonus = Math.round(pz.solvedFlux * 650);
      const batEfficiencyBonus = Math.round((totalBattery() / 200) * 450);
      pz.score = def.baseScore + fluxBonus + speedBonus + batEfficiencyBonus;

      // 3-Factor Performance Rating: Remaining Battery, Completion Time & Receiver Activation
      const batteryPct = Math.round(G.clamp(reservePct, 0, 100));
      const timeRatio = def.parTime / Math.max(def.parTime * 0.45, pz.solveTime);
      const timePct = Math.round(G.clamp(timeRatio * 100, 0, 100));
      const activeRatio = receivers.length > 0 ? beam.receiversHitCount / receivers.length : 1;
      const receiverPct = Math.round(G.clamp(activeRatio * 70 + pz.solvedFlux * 30, 0, 100));
      const composite = batteryPct * 0.35 + timePct * 0.30 + receiverPct * 0.35;

      pz.evalEfficiency = batteryPct;
      pz.evalTimePace = timePct;
      pz.evalReceiverScore = receiverPct;
      pz.evalRank = composite >= 84 ? 'S' : composite >= 70 ? 'A' : composite >= 54 ? 'B' : 'C';
      pz.evalTier =
        pz.evalRank === 'S'
          ? 'MASTERWORK'
          : pz.evalRank === 'A'
            ? 'PRIME'
            : pz.evalRank === 'B'
              ? 'STEADY'
              : 'CLEARED';
      pz.stars = pz.evalRank === 'S' || pz.evalRank === 'A' ? 3 : pz.evalRank === 'B' ? 2 : 1;

      const rankOrder = { C: 1, B: 2, A: 3, S: 4 };
      const prevBest = state.bestGrades[state.levelId];
      if (!prevBest || rankOrder[pz.evalRank] > rankOrder[prevBest]) {
        state.bestGrades[state.levelId] = pz.evalRank;
        N.saveBestGrades(state.bestGrades);
      }
      if (!state.bestScores[state.levelId] || pz.score > state.bestScores[state.levelId]) {
        state.bestScores[state.levelId] = pz.score;
        N.saveBestScores(state.bestScores);
      }
      if (!state.bestTimes[state.levelId] || pz.solveTime < state.bestTimes[state.levelId]) {
        state.bestTimes[state.levelId] = pz.solveTime;
        N.saveBestTimes(state.bestTimes);
      }

      // Unlock Achievements
      const newlyEarned = [];
      function grantAch(id) {
        if (state.achievements.indexOf(id) === -1) {
          state.achievements.push(id);
          newlyEarned.push(id);
        }
      }
      if (state.levelId === 1) grantAch('first_light');
      if (state.levelId === 2) grantAch('arch_navigator');
      if (state.levelId === 3) grantAch('twin_master');
      if (state.levelId === 4) grantAch('hadal_trinity');
      if (state.levelId === 5) grantAch('labyrinth_legend');
      if (state.levelId === 6 && !pz.zoneBreached) grantAch('gauntlet_sovereign');
      if (state.levelId === 6 && state.energyCore && state.energyCore.active) grantAch('citadel_core_master');
      if (reservePct >= 75) grantAch('energy_saver');
      if (pz.solveTime <= def.parTime) grantAch('speed_diver');
      pz.newlyEarnedAchievements = newlyEarned;
      if (newlyEarned.length > 0) {
        N.saveAchievements(state.achievements);
        renderAchievementsModal();
      }

      if (state.levelId === 1 && state.maxUnlockedLevel < 2) {
        state.maxUnlockedLevel = 2;
        pz.justUnlockedLevel2 = true;
        N.saveMaxUnlockedLevel(2);
        syncLevelChrome();
      } else if (state.levelId === 2 && state.maxUnlockedLevel < 3) {
        state.maxUnlockedLevel = 3;
        pz.justUnlockedLevel3 = true;
        N.saveMaxUnlockedLevel(3);
        syncLevelChrome();
      } else if (state.levelId === 3 && state.maxUnlockedLevel < 4) {
        state.maxUnlockedLevel = 4;
        pz.justUnlockedLevel4 = true;
        N.saveMaxUnlockedLevel(4);
        syncLevelChrome();
      } else if (state.levelId === 4 && state.maxUnlockedLevel < 6) {
        // Completing all Level 4 objectives unlocks Level 5 AND the Final Level (Level 6)!
        state.maxUnlockedLevel = 6;
        pz.justUnlockedLevel5 = true;
        pz.justUnlockedLevel6 = true;
        N.saveMaxUnlockedLevel(6);
        syncLevelChrome();
      } else if (state.levelId === 5 && state.maxUnlockedLevel < 6) {
        state.maxUnlockedLevel = 6;
        pz.justUnlockedLevel6 = true;
        N.saveMaxUnlockedLevel(6);
        syncLevelChrome();
      }

      pz.celebrateFlash = 1.6;
      if (state.levelId === 6) {
        audio.playGrandVictoryFanfare();
      } else {
        audio.playReceiverComplete();
      }
      for (let i = 0; i < receivers.length; i++) {
        const rObj = receivers[i];
        state.sonarPulses.push({ x: rObj.x, y: rObj.y, r: 24, maxR: 780, alpha: 0.85 });
        for (let b = 0; b < 32; b++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 55 + Math.random() * 175;
          state.lightSparks.push({
            x: rObj.x,
            y: rObj.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            r: 1.8 + Math.random() * 3.2,
            alpha: 1,
            rgb: b % 3 === 0 ? '255, 224, 128' : b % 2 === 0 ? '110, 255, 224' : '160, 246, 255',
            life: 1.0 + Math.random() * 1.1
          });
        }
      }
      state.sonarPulses.push({ x: state.submarine.x, y: state.submarine.y - 24, r: 20, maxR: 680, alpha: 0.65 });
    }

    audio.updateCharge(avgCharge, beam.hitsReceiver);

    // 5. Background Nautilus submarine gentle idle motion
    const sub = state.submarine;
    sub.x = sub.baseX + Math.sin(state.time * 0.22) * 14;
    sub.y = sub.baseY + Math.sin(state.time * 0.42) * 6;
    sub.propPhase += dt * 4.8;
    const targetBeacon = pz.solved ? 1 : avgCharge * 0.85;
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

    // 7. Expanding sonar pulses & hydro-dash shockwave rings
    for (let i = state.sonarPulses.length - 1; i >= 0; i--) {
      const p = state.sonarPulses[i];
      p.r += 340 * dt;
      p.alpha = Math.max(0, (1 - p.r / p.maxR) * 0.72);
      if (p.r >= p.maxR) {
        state.sonarPulses.splice(i, 1);
      }
    }
    for (let i = state.dashRings.length - 1; i >= 0; i--) {
      const d = state.dashRings[i];
      d.r += 260 * dt;
      d.alpha = Math.max(0, (1 - d.r / d.maxR) * 0.85);
      if (d.r >= d.maxR) {
        state.dashRings.splice(i, 1);
      }
    }

    // Spawn smooth cyan afterimage trails during rapid dash / boost
    if (bat.dashTimer > 0 && Math.random() < 0.72) {
      const mover = activeRefl || rig;
      state.dashTrails.push({
        x: mover.x,
        y: mover.y,
        angle: activeRefl ? mover.angle : mover.tilt,
        halfLen: activeRefl ? mover.halfLength : 24,
        kind: activeRefl ? 'reflector' : 'rig',
        alpha: 0.58
      });
    }
    for (let i = state.dashTrails.length - 1; i >= 0; i--) {
      const tr = state.dashTrails[i];
      tr.alpha -= dt * 2.2;
      if (tr.alpha <= 0.02) {
        state.dashTrails.splice(i, 1);
      }
    }

    // 8. Dynamic continuously changing crushing depth gradient zones (telegraph -> active -> recede)
    const zones = state.depthZones || [];
    let inCrushingZone = false;
    let anyWarnZone = false;
    let threatenedCount = 0;

    // Reset per-entity hazard state each tick
    rig.hazardState = 'clear';
    for (let ri = 0; ri < state.reflectors.length; ri++) {
      state.reflectors[ri].hazardState = 'clear';
    }

    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      if (!z.baseWidth) z.baseWidth = z.width;
      // Continuously breathing width & dual-frequency organic sweep path
      const breath = 0.86 + 0.32 * Math.sin(state.time * 0.82 + z.phase * 1.3);
      z.width = z.baseWidth * breath;

      const cyc = (state.time + z.phase) % z.cycleDur;
      if (cyc < z.warnStart) {
        z.state = 'clear';
        z.intensity = G.lerp(z.intensity, 0, Math.min(1, dt * 4));
        z.countdown = 0;
      } else if (cyc < z.activeStart) {
        z.state = 'warn';
        z.intensity = G.lerp(z.intensity, 1, Math.min(1, dt * 6));
        z.countdown = Math.max(0, z.activeStart - cyc);
        anyWarnZone = true;
      } else if (cyc < z.recedeStart) {
        z.state = 'active';
        z.intensity = G.lerp(z.intensity, 1, Math.min(1, dt * 5));
        z.countdown = 0;
      } else {
        z.state = 'recede';
        const rem = (z.cycleDur - cyc) / Math.max(0.1, z.cycleDur - z.recedeStart);
        z.intensity = G.clamp(rem, 0, 1);
        z.countdown = 0;
      }

      const zSpeedMult = state.survivalMode ? 1.35 : 1.0;
      const harmonic =
        Math.sin(state.time * z.sweepSpeed * zSpeedMult + z.phase) * z.sweepAmp +
        Math.sin(state.time * z.sweepSpeed * zSpeedMult * 2.15 + z.phase * 0.7) * (z.sweepAmp * 0.16);
      if (z.axis === 'x') {
        z.x = z.basePos + harmonic;
      } else {
        z.y = z.basePos + harmonic;
      }

      if (pz.solved) continue;
      const half = z.width * 0.5;

      // Check ALL reflectors + the Catoptric Rig for warn/crushing overlap!
      const entities = [rig].concat(state.reflectors);
      for (let ei = 0; ei < entities.length; ei++) {
        const ent = entities[ei];
        const hit =
          z.axis === 'x'
            ? Math.abs(ent.x - z.x) < half
            : Math.abs(ent.y - z.y) < half;
        if (!hit) continue;

        if (z.state === 'warn' && ent.hazardState !== 'crushing') {
          ent.hazardState = 'warn';
        } else if (z.state === 'active' && z.intensity > 0.35 && bat.shieldGrace <= 0) {
          ent.hazardState = 'crushing';
          inCrushingZone = true;
          threatenedCount += 1;

          // Push reflectors & rig gently out of alignment to force rapid repositioning
          const pushForce = ent === rig ? 150 : 120;
          if (z.axis === 'x') {
            const pushDir = ent.x >= z.x ? 1 : -1;
            ent.vx += pushDir * pushForce * dt;
          } else {
            const pushDir = ent.y >= z.y ? 1 : -1;
            ent.vy += pushDir * pushForce * dt;
          }

          // Subtle torsional disturbance on unlocked reflectors caught inside crushing fronts
          if (ent !== rig && !ent.locked) {
            ent.targetAngle += Math.sin(state.time * 4.5 + ei) * 0.22 * dt;
          }
        }
      }
    }

    if (inCrushingZone) {
      if (levelDef.noHazardEntry && !pz.solved) {
        pz.zoneBreached = true;
      }
      const totalDrain = Math.min(46, 18 + threatenedCount * 10);
      consumeBattery(totalDrain * dt);
    }

    state.depthHazardActive = inCrushingZone;
    state.depthHazardState = inCrushingZone ? 'crushing' : anyWarnZone ? 'warn' : 'clear';
    state.threatenedCount = threatenedCount;
  }

  function syncHud() {
    const beam = state.beam;
    hudBounces.textContent = beam ? String(beam.bounceCount) : '0';
    const allRecs = state.receivers && state.receivers.length ? state.receivers : [state.receiver];
    let avgRecCharge = 0;
    for (let i = 0; i < allRecs.length; i++) avgRecCharge += allRecs[i].charge;
    avgRecCharge /= allRecs.length;
    const pct = Math.round(avgRecCharge * 100);
    hudCharge.textContent = pct + '%';
    hudChargeBar.style.width = pct + '%';
    if (hudEnergy) {
      hudEnergy.textContent = Math.round(state.puzzle.energyCollected) + ' kJ';
    }
    hudActive.textContent =
      state.selectedId.toUpperCase() + (state.precisionMode ? ' · FINE' : '');

    // Show exact tilt/aim angle in degrees for the active mechanism
    let activeRad = state.rig.aimAngle;
    if (state.selectedId !== 'rig') {
      const rf = state.reflectors.find(function (r) { return r.id === state.selectedId; });
      if (rf) activeRad = rf.angle;
    }
    const deg = normalizeDeg(activeRad);
    hudAngle.textContent = deg.toFixed(1) + '\u00B0';

    // Sync dual-battery gauge cells & status badge
    const bat = state.battery;
    if (batFillA && batPctA) {
      const a = Math.round(bat.cellA);
      batFillA.style.width = a + '%';
      batFillA.classList.toggle('low', a < 25);
      batFillA.classList.toggle('mid', a >= 25 && a < 60);
      batPctA.textContent = a + '%';
    }
    if (batFillB && batPctB) {
      const b = Math.round(bat.cellB);
      batFillB.style.width = b + '%';
      batFillB.classList.toggle('low', b < 25);
      batFillB.classList.toggle('mid', b >= 25 && b < 60);
      batPctB.textContent = b + '%';
    }
    if (dashPipsEl) {
      const pips = dashPipsEl.querySelectorAll('.dash-pip');
      for (let i = 0; i < pips.length; i++) {
        const isFull = i < bat.dashCharges;
        const isCharging = i === bat.dashCharges && bat.dashRegenTimer > 0.1;
        pips[i].classList.toggle('full', isFull);
        pips[i].classList.toggle('charging', !isFull && isCharging);
      }
    }
    if (dashCountEl) {
      dashCountEl.textContent = bat.dashCharges + '/' + bat.dashMaxCharges;
    }
    if (survivalRowEl) {
      survivalRowEl.hidden = !state.survivalMode;
      if (state.survivalMode && survTimerEl && survDrainEl) {
        survTimerEl.textContent = state.survivalTime.toFixed(1) + 's';
        survDrainEl.textContent =
          state.survivalDrainRate > 0.1
            ? '\u2212' + state.survivalDrainRate.toFixed(1) + '/s'
            : 'SIPHON+';
      }
    }
    if (sfBackdrop && sfModal) {
      sfBackdrop.classList.toggle('visible', Boolean(state.survivalFailed));
      sfModal.classList.toggle('visible', Boolean(state.survivalFailed));
      if (state.survivalFailed) {
        if (sfTime) sfTime.textContent = state.survivalTime.toFixed(1) + 's';
        if (sfBest) sfBest.textContent = state.survivalBest.toFixed(1) + 's';
        if (sfLevel) sfLevel.textContent = 'L' + state.levelId;
      }
    }
    const totalPct = Math.round((totalBattery() / 200) * 100);
    if (hudBatteriesEl) {
      hudBatteriesEl.classList.toggle('warn-low', totalPct < 45 && totalPct >= 22);
      hudBatteriesEl.classList.toggle('critical', bat.depleted || totalPct < 22);
    }
    if (batStatusEl) {
      batStatusEl.classList.remove('draining', 'charging', 'low');
      if (bat.depleted || totalPct < 22) {
        batStatusEl.textContent = bat.depleted ? 'DEPLETED' : 'CRITICAL';
        batStatusEl.classList.add('low');
      } else if (state.depthHazardActive) {
        batStatusEl.textContent = 'CRUSHING';
        batStatusEl.classList.add('low');
      } else if (totalPct < 45) {
        batStatusEl.textContent = 'LOW POWER';
        batStatusEl.classList.add('draining');
      } else if (bat.dashTimer > 0) {
        batStatusEl.textContent = 'DASH';
        batStatusEl.classList.add('draining');
      } else if (bat.boosting) {
        batStatusEl.textContent = 'BOOSTING';
        batStatusEl.classList.add('draining');
      } else if (bat.recharging) {
        batStatusEl.textContent = 'RECHARGING';
        batStatusEl.classList.add('charging');
      } else {
        batStatusEl.textContent = 'READY';
      }
    }

    // Sync independent reflector console sliders, degrees & lit dots
    for (let i = 0; i < dockRefs.length; i++) {
      const ref = dockRefs[i];
      const reflObj = state.reflectors.find(function (r) { return r.id === ref.id; });
      if (!reflObj) continue;
      const isHit = Boolean(beam && beam.reflectorsHit.has(reflObj.id));
      const isCoord = Boolean(beam && beam.coordinatedReflectors && beam.coordinatedReflectors.has(reflObj.id));
      ref.pod.classList.toggle('selected', state.selectedId === reflObj.id);
      ref.pod.classList.toggle('lit', isHit);
      ref.pod.classList.toggle('coordinated', isCoord);
      ref.pod.classList.toggle('locked', Boolean(reflObj.locked));
      if (ref.lockBtn) {
        ref.lockBtn.classList.toggle('active', Boolean(reflObj.locked));
        ref.lockBtn.textContent = reflObj.locked ? '\uD83D\uDD12' : '\uD83D\uDD13';
      }
      const rDeg = normalizeDeg(reflObj.angle);
      ref.degEl.textContent = rDeg.toFixed(1) + '\u00B0';
      if (document.activeElement !== ref.slider) {
        ref.slider.value = rDeg.toFixed(1);
      }
    }

    // Sync live multi-reflection beam chain strip
    if (beamChainEl && beam) {
      const hitR1 = beam.reflectorsHit.has('R1');
      const hitR2 = beam.reflectorsHit.has('R2');
      const hitR3 = beam.reflectorsHit.has('R3');
      const hitR4 = beam.reflectorsHit.has('R4');
      const hitR5 = beam.reflectorsHit.has('R5');
      const hitR6 = beam.reflectorsHit.has('R6');
      const hitS1 = Boolean(beam.receiverHits && beam.receiverHits.S1);
      const hitS2 = Boolean(beam.receiverHits && beam.receiverHits.S2);
      const hitS3 = Boolean(beam.receiverHits && beam.receiverHits.S3);
      const hitS4 = Boolean(beam.receiverHits && beam.receiverHits.S4);
      if (state.levelId === 6) {
        beamChainEl.innerHTML =
          '<span class="chain-node lit">RIG</span>' +
          '<span class="chain-arrow ' + (hitR1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR1 ? 'lit' : '') + '">R1</span>' +
          '<span class="chain-arrow ' + (hitR2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR2 ? 'lit' : '') + '">R2\u229A</span>' +
          '<span class="chain-arrow ' + (hitR3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR3 ? 'lit' : '') + '">R3</span>' +
          '<span class="chain-arrow ' + (hitS1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS1 ? 'lit' : '') + '">S1</span>' +
          '<span class="chain-arrow ' + (hitR4 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR4 ? 'lit' : '') + '">R4\u229A</span>' +
          '<span class="chain-arrow ' + (hitS2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS2 ? 'lit' : '') + '">S2</span>' +
          '<span class="chain-arrow ' + (hitR5 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR5 ? 'lit' : '') + '">R5\u229A</span>' +
          '<span class="chain-arrow ' + (hitS3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS3 ? 'lit' : '') + '">S3</span>' +
          '<span class="chain-arrow ' + (hitR6 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR6 ? 'lit' : '') + '">R6</span>' +
          '<span class="chain-arrow ' + (hitS4 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS4 ? 'lit' : '') + '">S4</span>';
      } else if (state.levelId === 5) {
        beamChainEl.innerHTML =
          '<span class="chain-node lit">RIG</span>' +
          '<span class="chain-arrow ' + (hitR1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR1 ? 'lit' : '') + '">R1</span>' +
          '<span class="chain-arrow ' + (hitR2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR2 ? 'lit' : '') + '">R2\u229A</span>' +
          '<span class="chain-arrow ' + (hitR3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR3 ? 'lit' : '') + '">R3</span>' +
          '<span class="chain-arrow ' + (hitS1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS1 ? 'lit' : '') + '">S1</span>' +
          '<span class="chain-arrow ' + (hitR4 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR4 ? 'lit' : '') + '">R4\u229A</span>' +
          '<span class="chain-arrow ' + (hitS2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS2 ? 'lit' : '') + '">S2</span>' +
          '<span class="chain-arrow ' + (hitR5 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR5 ? 'lit' : '') + '">R5</span>' +
          '<span class="chain-arrow ' + (hitS3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS3 ? 'lit' : '') + '">S3</span>';
      } else if (state.levelId === 4) {
        beamChainEl.innerHTML =
          '<span class="chain-node lit">RIG</span>' +
          '<span class="chain-arrow ' + (hitR1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR1 ? 'lit' : '') + '">R1</span>' +
          '<span class="chain-arrow ' + (hitR2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR2 ? 'lit' : '') + '">R2\u229A</span>' +
          '<span class="chain-arrow ' + (hitS1 || hitR3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS1 ? 'lit' : '') + '">S1</span>' +
          '<span class="chain-arrow ' + (hitR3 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR3 ? 'lit' : '') + '">R3\u229A</span>' +
          '<span class="chain-arrow ' + (hitS2 || hitS3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS2 ? 'lit' : '') + '">S2</span>' +
          '<span class="chain-arrow ' + (hitS3 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node rec ' + (hitS3 ? 'lit' : '') + '">S3</span>';
      } else if (state.levelId === 3) {
        beamChainEl.innerHTML =
          '<span class="chain-node lit">RIG</span>' +
          '<span class="chain-arrow ' + (hitR1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR1 ? 'lit' : '') + '">R1</span>' +
          '<span class="chain-arrow ' + (hitR2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR2 ? 'lit' : '') + '">R2\u229A</span>' +
          '<span class="chain-arrow ' + (hitS1 || hitR3 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS1 ? 'lit' : '') + '">S1</span>' +
          '<span class="chain-arrow ' + (hitR3 ? 'lit' : '') + '">/</span>' +
          '<span class="chain-node ' + (hitR3 ? 'lit' : '') + '">R3</span>' +
          '<span class="chain-arrow ' + (hitS2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS2 ? 'lit' : '') + '">S2</span>';
      } else {
        beamChainEl.innerHTML =
          '<span class="chain-node lit">RIG</span>' +
          '<span class="chain-arrow ' + (hitR1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR1 ? 'lit' : '') + '">R1</span>' +
          '<span class="chain-arrow ' + (hitR2 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node ' + (hitR2 ? 'lit' : '') + '">R2</span>' +
          '<span class="chain-arrow ' + (hitS1 ? 'lit' : '') + '">\u2192</span>' +
          '<span class="chain-node rec ' + (hitS1 ? 'lit' : '') + '">RECEIVER</span>';
      }
    }

    // Sync live 3-step objective checklist
    const hasR1 = Boolean(beam && beam.reflectorsHit.has('R1'));
    const hasR2 = Boolean(beam && beam.reflectorsHit.has('R2'));
    const hasR3 = Boolean(beam && beam.reflectorsHit.has('R3'));
    const pz = state.puzzle;
    if (state.levelId === 6) {
      const hitS1 = Boolean(beam && beam.receiverHits && beam.receiverHits.S1);
      const hitS2 = Boolean(beam && beam.receiverHits && beam.receiverHits.S2);
      const hitS3 = Boolean(beam && beam.receiverHits && beam.receiverHits.S3);
      const hitS4 = Boolean(beam && beam.receiverHits && beam.receiverHits.S4);
      if (objR1) objR1.classList.toggle('done', (beam && beam.reflectorsHit.size >= 6) || pz.solved);
      if (objR2) objR2.classList.toggle('done', (state.energyCore && (state.energyCore.unlocked || state.energyCore.completed)) || pz.solved);
      if (objRec) objRec.classList.toggle('done', (!pz.zoneBreached && pz.solved));
    } else if (state.levelId === 5) {
      const hitS1 = Boolean(beam && beam.receiverHits && beam.receiverHits.S1);
      const hitS2 = Boolean(beam && beam.receiverHits && beam.receiverHits.S2);
      const hitS3 = Boolean(beam && beam.receiverHits && beam.receiverHits.S3);
      if (objR1) objR1.classList.toggle('done', (beam && beam.reflectorsHit.size >= 5) || pz.solved);
      if (objR2) objR2.classList.toggle('done', (hitS1 && hitS2 && hitS3) || pz.solved);
      if (objRec) objRec.classList.toggle('done', pz.solved);
    } else if (state.levelId === 4) {
      const hitS1 = Boolean(beam && beam.receiverHits && beam.receiverHits.S1);
      const hitS2 = Boolean(beam && beam.receiverHits && beam.receiverHits.S2);
      const hitS3 = Boolean(beam && beam.receiverHits && beam.receiverHits.S3);
      if (objR1) objR1.classList.toggle('done', (hasR1 && hasR2 && hasR3) || pz.solved);
      if (objR2) objR2.classList.toggle('done', (hitS1 && hitS2 && hitS3) || pz.solved);
      if (objRec) objRec.classList.toggle('done', pz.solved);
    } else if (state.levelId === 3) {
      if (objR1) objR1.classList.toggle('done', (hasR1 && hasR2) || pz.solved);
      if (objR2) objR2.classList.toggle('done', (hasR3 && beam && beam.receiverHits.S1) || pz.solved);
      if (objRec) objRec.classList.toggle('done', pz.solved);
    } else {
      if (objR1) objR1.classList.toggle('done', hasR1 || pz.solved);
      if (objR2) objR2.classList.toggle('done', (hasR1 && hasR2) || pz.solved);
      if (objRec) objRec.classList.toggle('done', pz.solved);
    }

    statusBanner.classList.remove('warn', 'danger');
    if (pressureVignette) {
      pressureVignette.classList.toggle('visible', Boolean(state.depthHazardActive && !state.puzzle.solved));
    }
    if (pz.solved) {
      const def = N.LEVELS[state.levelId] || N.LEVELS[1];
      statusBanner.classList.add('visible');
      statusText.textContent =
        beam && beam.allReceiversHit
          ? 'SUNLIGHT LOCKED · ' + Math.round((beam.deliveredFlux || 0) * 100) + '% FLUX'
          : 'LEVEL ' + state.levelId + ' COMPLETE · CONDUIT ENERGIZED';
      if (completeBackdrop) completeBackdrop.classList.add('visible');
      if (puzzleCompleteCard) {
        puzzleCompleteCard.classList.add('visible');
        if (pcBadge) pcBadge.textContent = 'LEVEL ' + state.levelId + ' COMPLETE';
        if (pcTitle) pcTitle.textContent = def.title + ' Energized';
        if (pcSubtitle) {
          pcSubtitle.textContent =
            state.levelId === 6
              ? 'All 4 solar receivers synchronized and the Final Energy Core ignited!'
              : state.levelId === 5
                ? 'All 5 reflectors and 3 abyssal receivers conquered!'
                : state.levelId === 4
                  ? 'All 3 interconnected reflectors and all 3 solar receivers ignited!'
                  : state.levelId === 3
                    ? 'All 3 reflectors and both solar receivers restored across the trench!'
                    : 'Sunlight locked through all reflectors into the Solar Receiver.';
        }
        if (pcUnlock) {
          pcUnlock.classList.toggle('visible', state.levelId < 6);
          if (pcUnlockText) {
            if (state.levelId === 1) {
              pcUnlockText.textContent = pz.justUnlockedLevel2
                ? 'LEVEL 2 UNLOCKED: THE ABYSSAL ARCH'
                : 'LEVEL 2 AVAILABLE: THE ABYSSAL ARCH';
            } else if (state.levelId === 2) {
              pcUnlockText.textContent = pz.justUnlockedLevel3
                ? 'LEVEL 3 UNLOCKED: THE TWIN BASINS'
                : 'LEVEL 3 AVAILABLE: THE TWIN BASINS';
            } else if (state.levelId === 3) {
              pcUnlockText.textContent = pz.justUnlockedLevel4
                ? 'LEVEL 4 UNLOCKED: THE HADAL TRINITY'
                : 'LEVEL 4 AVAILABLE: THE HADAL TRINITY';
            } else if (state.levelId === 4) {
              pcUnlockText.textContent = pz.justUnlockedLevel6
                ? 'FINAL LEVEL UNLOCKED: LEVEL 6 — THE HADAL CITADEL'
                : 'FINAL LEVEL AVAILABLE: LEVEL 6 — THE HADAL CITADEL';
            } else if (state.levelId === 5) {
              pcUnlockText.textContent = pz.justUnlockedLevel6
                ? 'LEVEL 6 UNLOCKED: THE HADAL CITADEL'
                : 'LEVEL 6 AVAILABLE: THE HADAL CITADEL';
            }
          }
        }
        if (btnNextLevel) {
          btnNextLevel.textContent = state.levelId < 6 ? 'Next Level \u2192' : 'Grand Victory \u2605';
        }
        if (pcReserve) {
          pcReserve.textContent = (pz.solvedReservePct !== undefined ? pz.solvedReservePct : Math.round((totalBattery() / 200) * 100)) + '%';
        }
        if (pcRank) {
          const rk = pz.evalRank || 'A';
          pcRank.textContent = rk;
          pcRank.className = 'pc-rank rank-' + rk.toLowerCase();
        }
        if (pcTier) {
          pcTier.textContent = pz.evalTier || 'PRIME';
        }
        if (evalEffBar && evalEffPct) {
          evalEffBar.style.width = (pz.evalEfficiency || 0) + '%';
          evalEffPct.textContent = (pz.evalEfficiency || 0) + '%';
        }
        if (evalTimeBar && evalTimePct) {
          evalTimeBar.style.width = (pz.evalTimePace || 0) + '%';
          evalTimePct.textContent = (pz.evalTimePace || 0) + '%';
        }
        if (evalRecvBar && evalRecvPct) {
          evalRecvBar.style.width = (pz.evalReceiverScore || 0) + '%';
          evalRecvPct.textContent = (pz.evalReceiverScore || 0) + '%';
        }
        if (pcAchievements) {
          const newList = pz.newlyEarnedAchievements || [];
          pcAchievements.innerHTML = '';
          for (let i = 0; i < newList.length; i++) {
            const defA = (N.ACHIEVEMENTS || []).find(function (a) { return a.id === newList[i]; });
            if (!defA) continue;
            const pill = document.createElement('span');
            pill.className = 'pc-ach-pill';
            pill.textContent = defA.icon + ' ' + defA.title;
            pcAchievements.appendChild(pill);
          }
        }
        if (!countUpShown) {
          countUpShown = true;
          animateCompletionStats(pz.score, pz.energyCollected, pz.solveTime || 0, pz.stars);
        }
      }
      if (celebrationVignette) celebrationVignette.classList.add('visible');
    } else if (pz.zoneBreached && !pz.solved) {
      statusBanner.classList.add('visible', 'danger');
      statusText.textContent = 'CRUSHING ZONE BREACHED — PRESS R TO RETRY CLEAN RUN';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (state.depthHazardActive) {
      statusBanner.classList.add('visible', 'danger');
      statusText.textContent =
        bat.depleted || totalPct < 22
          ? 'CRITICAL BATTERY & CRUSHING DEPTH — EVACUATE NOW'
          : 'CRUSHING DEPTH — MOVE CLEAR OF PRESSURE FRONT';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (bat.depleted || totalPct < 22) {
      statusBanner.classList.add('visible', 'danger');
      statusText.textContent = bat.depleted
        ? 'BATTERY DEPLETED — PAUSE FOR SOLAR RECHARGE'
        : 'CRITICAL BATTERY (' + totalPct + '%) — CONSERVE DASHES';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (beam && beam.blockedByObstacle) {
      statusBanner.classList.add('visible', 'warn');
      statusText.textContent = 'BEAM BLOCKED — ADJUST REFLECTOR ANGLE OR TIMING';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (pz.lowReserveWarning) {
      const def = N.LEVELS[state.levelId] || N.LEVELS[1];
      statusBanner.classList.add('visible', 'warn');
      statusText.textContent =
        'RESERVE LOW — RECHARGE TO \u2265 ' + (def.minBatteryPct || 0) + '% BATTERY TO COMPLETE';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (pz.lowFluxWarning) {
      statusBanner.classList.add('visible', 'warn');
      statusText.textContent = 'LOW FLUX — POSITION REFLECTORS CLOSER TO CONCENTRATE LIGHT';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (pz.needsBothWarning) {
      statusBanner.classList.add('visible', 'warn');
      statusText.textContent =
        state.levelId === 3
          ? 'ALIGN R1, R2 & R3 TO POWER BOTH S1 & S2'
          : 'ROUTE SUNLIGHT THROUGH BOTH R1 & R2';
      if (completeBackdrop) completeBackdrop.classList.remove('visible');
      if (puzzleCompleteCard) puzzleCompleteCard.classList.remove('visible');
      if (celebrationVignette) celebrationVignette.classList.remove('visible');
    } else if (beam && beam.hitsReceiver) {
      statusBanner.classList.add('visible');
      const fluxPct = Math.round((beam.deliveredFlux || 0) * 100);
      const def = N.LEVELS[state.levelId] || N.LEVELS[1];
      const reqR = def.requiredReflectors || 2;
      const totRec = (state.receivers && state.receivers.length) || 1;
      const coordC = beam.coordinatedCount !== undefined ? beam.coordinatedCount : beam.reflectorsHit.size;
      statusText.textContent =
        state.energyCore && state.energyCore.active && state.energyCore.unlocked
          ? 'ENERGY CORE UNLOCKED · CHARGING ' + Math.round(state.energyCore.charge * 100) + '%'
          : totRec >= 2
            ? 'SYNC ' + beam.receiversHitCount + '/' + totRec + ' · CHAIN ' + coordC + '/' + reqR + ' · ' + fluxPct + '% FLUX'
            : 'CHARGING SOLAR RECEIVER · ' + fluxPct + '% FLUX';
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
