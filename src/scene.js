(function (global) {
  'use strict';

  const N = (global.Nautilus = global.Nautilus || {});
  const G = N.Geometry;

  function buildTrenchGeometry(levelId) {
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

    if (levelId === 2) {
      // Level 2: "The Abyssal Arch" — taller lower ridge + hanging upper stalactite baffle
      // creating a dramatic narrow window for threading sunlight across the Nautilus!
      const floorRidge = [
        { x: -160, y: 840 },
        { x: -160, y: 610 },
        { x: 120, y: 594 },
        { x: 265, y: 604 },
        { x: 390, y: 612 },
        { x: 472, y: 582 },
        { x: 538, y: 488 },
        { x: 592, y: 416 },
        { x: 658, y: 398 },
        { x: 726, y: 422 },
        { x: 790, y: 506 },
        { x: 862, y: 592 },
        { x: 960, y: 606 },
        { x: 1095, y: 610 },
        { x: 1440, y: 638 },
        { x: 1440, y: 840 }
      ];

      const ceilingArch = [
        { x: 515, y: -140 },
        { x: 760, y: -140 },
        { x: 742, y: 90 },
        { x: 716, y: 198 },
        { x: 678, y: 262 },
        { x: 634, y: 280 },
        { x: 586, y: 254 },
        { x: 552, y: 176 },
        { x: 528, y: 78 }
      ];

      return { leftWall, rightWall, floorRidge, extraPolys: [ceilingArch] };
    }

    // Level 1: Stepped trench floor with central basalt seamount ridge that makes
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

    return { leftWall, rightWall, floorRidge, extraPolys: [] };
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

  function createConduitPath(levelId) {
    if (levelId === 2) {
      return [
        { x: 1064, y: 210 },
        { x: 1155, y: 210 },
        { x: 1172, y: 295 },
        { x: 1154, y: 460 },
        { x: 1110, y: 604 },
        { x: 960, y: 606 },
        { x: 862, y: 592 },
        { x: 790, y: 506 },
        { x: 726, y: 422 },
        { x: 658, y: 398 },
        { x: 592, y: 416 }
      ];
    }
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

  const LEVELS = {
    1: {
      id: 1,
      title: 'The Trench Gate',
      eyebrow: 'LEVEL 1 · 3,840 M',
      baseScore: 1000,
      parTime: 22,
      energyTarget: 750,
      objectives: [
        'Strike Reflector <strong>R1</strong>',
        'Bounce light onto <strong>R2</strong>',
        'Energize <strong>Solar Receiver</strong>'
      ]
    },
    2: {
      id: 2,
      title: 'The Abyssal Arch',
      eyebrow: 'LEVEL 2 · 4,210 M',
      baseScore: 1500,
      parTime: 30,
      energyTarget: 1100,
      objectives: [
        'Strike Reflector <strong>R1</strong>',
        'Thread arch to <strong>R2</strong>',
        'Energize <strong>Solar Receiver</strong>'
      ]
    }
  };

  function createDefaultEntities(levelId) {
    const isL2 = levelId === 2;
    const rigPos = isL2 ? { x: 204, y: 492 } : { x: 215, y: 418 };
    const r1Pos = isL2 ? { x: 416, y: 344 } : { x: 460, y: 196 };
    const r2Pos = isL2 ? { x: 924, y: 336 } : { x: 962, y: 214 };
    const recPos = isL2 ? { x: 1030, y: 208 } : { x: 998, y: 536 };
    const r1Off = isL2 ? 0.095 : -0.085;
    const r2Off = isL2 ? 0.165 : -0.21;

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
          angle: idealR1 + r1Off,
          targetAngle: idealR1 + r1Off,
          angVel: 0,
          halfLength: 56,
          handleDist: 72,
          hitGlow: 0,
          hitPoint: null,
          anchorX: isL2 ? 396 : 436,
          anchorY: isL2 ? 608 : 598,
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
          angle: idealR2 + r2Off,
          targetAngle: idealR2 + r2Off,
          angVel: 0,
          halfLength: 56,
          handleDist: 72,
          hitGlow: 0,
          hitPoint: null,
          anchorX: isL2 ? 904 : 938,
          anchorY: isL2 ? 602 : 598,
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
        pedestalY: isL2 ? 608 : 600,
        wallMount: isL2,
        wallMountX: 1178
      }
    };
  }

  function makePuzzleState(levelId) {
    const def = LEVELS[levelId] || LEVELS[1];
    return {
      id: def.id,
      title: def.title,
      eyebrow: def.eyebrow,
      elapsed: 0,
      solveTime: null,
      solvedFlux: 0,
      energyCollected: 0,
      energyTarget: def.energyTarget,
      score: 0,
      stars: 0,
      justUnlockedLevel2: false,
      needsBothWarning: false,
      solved: false,
      celebrateFlash: 0
    };
  }

  function loadMaxUnlockedLevel() {
    try {
      const saved = parseInt(global.localStorage.getItem('nautilus_catoptric_progress_v1') || '1', 10);
      return saved >= 2 ? 2 : 1;
    } catch (err) {
      return 1;
    }
  }

  function saveMaxUnlockedLevel(level) {
    try {
      global.localStorage.setItem('nautilus_catoptric_progress_v1', String(level));
    } catch (err) {}
  }

  function createInitialState(levelId) {
    const activeLevel = levelId === 2 ? 2 : 1;
    const trench = buildTrenchGeometry(activeLevel);
    const entities = createDefaultEntities(activeLevel);
    const particles = buildParticles();
    const colliders = [trench.leftWall, trench.rightWall, trench.floorRidge].concat(trench.extraPolys);

    return {
      time: 0,
      levelId: activeLevel,
      maxUnlockedLevel: loadMaxUnlockedLevel(),
      trench,
      colliders,
      parallax: buildParallaxRidges(),
      kelp: buildKelpStrands(),
      conduit: createConduitPath(activeLevel),
      vents: [
        { x: 492, y: 545, radius: 14, phase: 0.4 },
        { x: 824, y: 582, radius: 12, phase: 2.1 }
      ],
      submarine: {
        baseX: 642,
        baseY: activeLevel === 2 ? 342 : 318,
        x: 642,
        y: activeLevel === 2 ? 342 : 318,
        scale: activeLevel === 2 ? 0.84 : 0.96,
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
      puzzle: makePuzzleState(activeLevel)
    };
  }

  function loadLevel(state, levelId) {
    const nextId = levelId === 2 ? 2 : 1;
    const trench = buildTrenchGeometry(nextId);
    const fresh = createDefaultEntities(nextId);
    state.levelId = nextId;
    state.trench = trench;
    state.colliders = [trench.leftWall, trench.rightWall, trench.floorRidge].concat(trench.extraPolys);
    state.conduit = createConduitPath(nextId);
    state.submarine.baseY = nextId === 2 ? 342 : 318;
    state.submarine.y = state.submarine.baseY;
    state.submarine.scale = nextId === 2 ? 0.84 : 0.96;
    state.rig = fresh.rig;
    state.reflectors = fresh.reflectors;
    state.receiver = fresh.receiver;
    state.selectedId = 'rig';
    state.drag = null;
    state.autoAlignActive = false;
    state.prevHitIds = new Set();
    state.lightSparks = [];
    state.puzzle = makePuzzleState(nextId);
    state.sonarPulses.push({ x: state.rig.x, y: state.rig.y, r: 10, maxR: 560, alpha: 0.72 });
  }

  function resetSceneEntities(state) {
    loadLevel(state, state.levelId);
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

  N.LEVELS = LEVELS;
  N.createInitialState = createInitialState;
  N.loadLevel = loadLevel;
  N.resetSceneEntities = resetSceneEntities;
  N.alignReflectorsToSolution = alignReflectorsToSolution;
  N.saveMaxUnlockedLevel = saveMaxUnlockedLevel;
})(window);
