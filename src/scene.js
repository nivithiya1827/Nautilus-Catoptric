(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;

  function buildTrenchGeometry() {
    // Solid basalt polygons used for both rendering and exact ray/rig collision
    const leftWall = [
      { x: -160, y: -120 },
      { x: 145, y: -120 },
      { x: 120, y: 60 },
      { x: 96, y: 155 },
      { x: 112, y: 245 },
      { x: 78, y: 345 },
      { x: 90, y: 455 },
      { x: 118, y: 540 },
      { x: 150, y: 605 },
      { x: -160, y: 650 }
    ];

    const rightWall = [
      { x: 1135, y: -120 },
      { x: 1440, y: -120 },
      { x: 1440, y: 650 },
      { x: 1110, y: 625 },
      { x: 1140, y: 560 },
      { x: 1168, y: 485 },
      { x: 1192, y: 390 },
      { x: 1170, y: 295 },
      { x: 1188, y: 195 },
      { x: 1152, y: 95 }
    ];

    // Stepped trench floor with central basalt seamount ridge that makes
    // routing around it via R1 and R2 naturally meaningful
    const floorRidge = [
      { x: -160, y: 840 },
      { x: -160, y: 608 },
      { x: 110, y: 590 },
      { x: 240, y: 602 },
      { x: 360, y: 618 },
      { x: 448, y: 596 },
      { x: 508, y: 525 },
      { x: 568, y: 468 },
      { x: 632, y: 426 },
      { x: 688, y: 438 },
      { x: 742, y: 486 },
      { x: 808, y: 566 },
      { x: 874, y: 602 },
      { x: 960, y: 598 },
      { x: 1068, y: 598 },
      { x: 1155, y: 612 },
      { x: 1440, y: 638 },
      { x: 1440, y: 840 }
    ];

    return { leftWall, rightWall, floorRidge };
  }

  function buildParallaxRidges() {
    return [
      {
        color: '#061829',
        points: [
          { x: -200, y: 470 }, { x: 80, y: 320 }, { x: 250, y: 380 },
          { x: 410, y: 260 }, { x: 580, y: 360 }, { x: 790, y: 270 },
          { x: 980, y: 340 }, { x: 1160, y: 240 }, { x: 1480, y: 360 },
          { x: 1480, y: 800 }, { x: -200, y: 800 }
        ]
      },
      {
        color: '#041220',
        points: [
          { x: -200, y: 540 }, { x: 160, y: 440 }, { x: 340, y: 495 },
          { x: 520, y: 385 }, { x: 700, y: 435 }, { x: 875, y: 395 },
          { x: 1070, y: 465 }, { x: 1290, y: 410 }, { x: 1480, y: 480 },
          { x: 1480, y: 800 }, { x: -200, y: 800 }
        ]
      }
    ];
  }

  function buildKelpStrands() {
    const anchors = [
      { x: 165, y: 598, h: 98, count: 6 },
      { x: 194, y: 602, h: 72, count: 5 },
      { x: 342, y: 616, h: 86, count: 6 },
      { x: 462, y: 586, h: 64, count: 5 },
      { x: 782, y: 544, h: 74, count: 5 },
      { x: 865, y: 600, h: 92, count: 6 },
      { x: 1094, y: 604, h: 76, count: 5 }
    ];
    return anchors.map(function (a, i) {
      return {
        x: a.x,
        y: a.y,
        height: a.h,
        segments: a.count,
        phase: i * 1.37,
        hue: i % 2 === 0 ? 'rgba(26, 98, 102, 0.78)' : 'rgba(20, 74, 88, 0.72)'
      };
    });
  }

  function buildParticles() {
    const marineSnow = [];
    for (let i = 0; i < 110; i++) {
      marineSnow.push({
        x: Math.random() * (N.WORLD_W + 240) - 120,
        y: Math.random() * (N.WORLD_H + 80) - 40,
        r: 0.7 + Math.random() * 1.9,
        vx: -4 + Math.random() * 8,
        vy: 5 + Math.random() * 14,
        alpha: 0.16 + Math.random() * 0.42,
        twinkle: Math.random() * Math.PI * 2,
        biolum: Math.random() < 0.22
      });
    }

    const bubbles = [];
    for (let i = 0; i < 34; i++) {
      const origin = i % 3 === 0 ? 492 : i % 3 === 1 ? 824 : 200 + Math.random() * 900;
      bubbles.push({
        x: origin + (Math.random() - 0.5) * 32,
        baseX: origin,
        y: 60 + Math.random() * 580,
        r: 1.5 + Math.random() * 4.2,
        speed: 18 + Math.random() * 34,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleAmp: 4 + Math.random() * 9,
        alpha: 0.18 + Math.random() * 0.35
      });
    }

    return { marineSnow, bubbles };
  }

  function createConduitPath() {
    // Glowing power conduit snaking from Solar Receiver pedestal across the trench floor
    return [
      { x: 995, y: 586 },
      { x: 965, y: 599 },
      { x: 874, y: 602 },
      { x: 808, y: 566 },
      { x: 742, y: 486 },
      { x: 688, y: 438 },
      { x: 632, y: 426 },
      { x: 568, y: 468 },
      { x: 508, y: 525 },
      { x: 448, y: 596 },
      { x: 360, y: 618 }
    ];
  }

  function createDefaultEntities() {
    const rigPos = { x: 215, y: 418 };
    const r1Pos = { x: 460, y: 196 };
    const r2Pos = { x: 962, y: 214 };
    const recPos = { x: 998, y: 536 };

    const aimToR1 = Math.atan2(r1Pos.y - (rigPos.y - 4), r1Pos.x - rigPos.x);
    const idealR1 = G.idealMirrorAngle({ x: rigPos.x, y: rigPos.y - 4 }, r1Pos, r2Pos);
    const idealR2 = G.idealMirrorAngle(r1Pos, r2Pos, recPos);

    return {
      rig: {
        x: rigPos.x,
        y: rigPos.y,
        vx: 0,
        vy: 0,
        radius: 28,
        aimAngle: aimToR1,
        targetAimAngle: aimToR1,
        angVel: 0,
        tilt: 0,
        thrustDirX: 0,
        thrustDirY: 0,
        bobPhase: 0,
        propPhase: 0
      },
      reflectors: [
        {
          id: 'R1',
          label: 'R1',
          x: r1Pos.x,
          y: r1Pos.y,
          targetX: r1Pos.x,
          targetY: r1Pos.y,
          vx: 0,
          vy: 0,
          // Slightly tilted off ideal so the player aligns BOTH R1 and R2!
          angle: idealR1 - 0.085,
          targetAngle: idealR1 - 0.085,
          angVel: 0,
          halfLength: 56,
          handleDist: 72,
          hitGlow: 0,
          hitPoint: null,
          anchorX: 436,
          anchorY: 598,
          thrustDirX: 0,
          thrustDirY: 0,
          tiltBank: 0
        },
        {
          id: 'R2',
          label: 'R2',
          x: r2Pos.x,
          y: r2Pos.y,
          targetX: r2Pos.x,
          targetY: r2Pos.y,
          vx: 0,
          vy: 0,
          // Slightly tilted off ideal on load so the golden 2-bounce beam
          // immediately invites the player to nudge R2 onto the Solar Receiver!
          angle: idealR2 - 0.21,
          targetAngle: idealR2 - 0.21,
          angVel: 0,
          halfLength: 56,
          handleDist: 72,
          hitGlow: 0,
          hitPoint: null,
          anchorX: 938,
          anchorY: 598,
          thrustDirX: 0,
          thrustDirY: 0,
          tiltBank: 0
        }
      ],
      receiver: {
        x: recPos.x,
        y: recPos.y,
        hitRadius: 34,
        charge: 0,
        receiving: false,
        completed: false,
        petalAngle: 0,
        glowPulse: 0,
        pedestalY: 600
      }
    };
  }

  function createInitialState() {
    const trench = buildTrenchGeometry();
    const entities = createDefaultEntities();
    const particles = buildParticles();

    return {
      time: 0,
      trench,
      colliders: [trench.leftWall, trench.rightWall, trench.floorRidge],
      parallax: buildParallaxRidges(),
      kelp: buildKelpStrands(),
      conduit: createConduitPath(),
      vents: [
        { x: 492, y: 545, radius: 14, phase: 0.4 },
        { x: 824, y: 582, radius: 12, phase: 2.1 }
      ],
      submarine: {
        baseX: 642,
        baseY: 318,
        x: 642,
        y: 318,
        scale: 0.96,
        propPhase: 0,
        sonarAngle: 0,
        beaconPower: 0
      },
      marineSnow: particles.marineSnow,
      bubbles: particles.bubbles,
      thrusterBubbles: [],
      lightSparks: [],
      sonarPulses: [],
      rig: entities.rig,
      reflectors: entities.reflectors,
      receiver: entities.receiver,
      beam: null,
      prevHitIds: new Set(),
      selectedId: 'rig', // 'rig' | 'R1' | 'R2'
      hovered: null, // { type: 'reflector'|'handle'|'rig'|'receiver', id }
      drag: null, // { mode: 'move'|'rotate', id, offsetX, offsetY, angleOffset }
      pointerWorld: { x: entities.reflectors[0].x, y: entities.reflectors[0].y, active: false },
      autoAlignActive: false,
      precisionMode: false,
      puzzle: {
        id: 1,
        title: 'The Trench Gate',
        elapsed: 0,
        solveTime: null,
        solvedFlux: 0,
        needsBothWarning: false,
        solved: false,
        celebrateFlash: 0
      }
    };
  }

  function resetSceneEntities(state) {
    const fresh = createDefaultEntities();
    state.rig = fresh.rig;
    state.reflectors = fresh.reflectors;
    state.receiver = fresh.receiver;
    state.selectedId = 'rig';
    state.drag = null;
    state.autoAlignActive = false;
    state.puzzle = {
      id: 1,
      title: 'The Trench Gate',
      elapsed: 0,
      solveTime: null,
      solvedFlux: 0,
      needsBothWarning: false,
      solved: false,
      celebrateFlash: 0
    };
    state.sonarPulses.push({ x: state.rig.x, y: state.rig.y, r: 10, maxR: 540, alpha: 0.7 });
  }

  function alignReflectorsToSolution(state) {
    const r1 = state.reflectors[0];
    const r2 = state.reflectors[1];
    const rec = state.receiver;
    const emitter = G.getEmitterOrigin(state.rig);

    r1.targetAngle = G.idealMirrorAngle(emitter, r1, r2);
    r2.targetAngle = G.idealMirrorAngle(r1, r2, rec);
    r1.angVel = 0;
    r2.angVel = 0;
    state.rig.angVel = 0;
    state.rig.targetAimAngle = Math.atan2(r1.y - (state.rig.y - 4), r1.x - state.rig.x);
    state.autoAlignActive = true;
  }

  N.createInitialState = createInitialState;
  N.resetSceneEntities = resetSceneEntities;
  N.alignReflectorsToSolution = alignReflectorsToSolution;
})(window);
