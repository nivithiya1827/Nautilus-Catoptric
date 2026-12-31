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

    if (levelId === 6) {
      // Level 6 (Final Environment): "The Hadal Citadel" — Expansive 1920×1080 abyssal trench
      // with complex interconnected pathways, 6 reflectors (R2/R4/R5 splitters), and 4 Solar Receivers!
      const lWall = [
        { x: -220, y: -180 },
        { x: 136, y: -180 },
        { x: 108, y: 120 },
        { x: 84, y: 340 },
        { x: 112, y: 560 },
        { x: 82, y: 780 },
        { x: 122, y: 940 },
        { x: -220, y: 1000 }
      ];
      const rWall = [
        { x: 1810, y: -180 },
        { x: 2140, y: -180 },
        { x: 2140, y: 1000 },
        { x: 1795, y: 950 },
        { x: 1830, y: 760 },
        { x: 1850, y: 560 },
        { x: 1825, y: 360 },
        { x: 1848, y: 160 },
        { x: 1815, y: 0 }
      ];
      const fRidge = [
        { x: -220, y: 1260 },
        { x: -220, y: 950 },
        { x: 120, y: 930 },
        { x: 340, y: 940 },
        { x: 520, y: 930 },
        { x: 700, y: 935 },
        { x: 825, y: 690 },
        { x: 910, y: 645 },
        { x: 990, y: 932 },
        { x: 1110, y: 932 },
        { x: 1245, y: 938 },
        { x: 1300, y: 690 },
        { x: 1365, y: 685 },
        { x: 1410, y: 930 },
        { x: 1495, y: 932 },
        { x: 1585, y: 936 },
        { x: 1625, y: 760 },
        { x: 1785, y: 790 },
        { x: 1820, y: 945 },
        { x: 2140, y: 990 },
        { x: 2140, y: 1260 }
      ];

      // Hanging upper basalt spires framing the narrow upper corridor (y ≈ 270 stays clear!)
      const spireA = [
        { x: 470, y: -180 }, { x: 560, y: -180 }, { x: 542, y: 140 }, { x: 514, y: 182 }, { x: 486, y: 140 }
      ];
      const spireB = [
        { x: 860, y: -180 }, { x: 950, y: -180 }, { x: 932, y: 142 }, { x: 904, y: 185 }, { x: 876, y: 142 }
      ];
      const spireC = [
        { x: 1245, y: -180 }, { x: 1335, y: -180 }, { x: 1318, y: 140 }, { x: 1290, y: 180 }, { x: 1262, y: 140 }
      ];

      // Suspended lower ledges forming interconnected canyon pathways
      const ledgeWest = [
        { x: 280, y: 520 }, { x: 465, y: 520 }, { x: 445, y: 568 }, { x: 305, y: 572 }
      ];
      const ledgeMid = [
        { x: 815, y: 458 }, { x: 995, y: 458 }, { x: 975, y: 504 }, { x: 838, y: 508 }
      ];
      const ledgeEast = [
        { x: 1205, y: 468 }, { x: 1375, y: 468 }, { x: 1352, y: 514 }, { x: 1228, y: 518 }
      ];

      return {
        leftWall: lWall,
        rightWall: rWall,
        floorRidge: fRidge,
        extraPolys: [spireA, spireB, spireC, ledgeWest, ledgeMid, ledgeEast],
        platforms: [ledgeWest, ledgeMid, ledgeEast]
      };
    }

    if (levelId === 5) {
      // Level 5: Deeper 1760×980 trench with narrow basalt
      // corridors, dividing rock spires, 5 reflectors, and 3 separated Solar Receivers!
      const lWall = [
        { x: -200, y: -160 },
        { x: 138, y: -160 },
        { x: 112, y: 120 },
        { x: 88, y: 310 },
        { x: 108, y: 500 },
        { x: 82, y: 690 },
        { x: 122, y: 845 },
        { x: -200, y: 900 }
      ];
      const rWall = [
        { x: 1645, y: -160 },
        { x: 1960, y: -160 },
        { x: 1960, y: 900 },
        { x: 1625, y: 855 },
        { x: 1660, y: 710 },
        { x: 1685, y: 540 },
        { x: 1665, y: 365 },
        { x: 1688, y: 190 },
        { x: 1650, y: 20 }
      ];
      const fRidge = [
        { x: -200, y: 1140 },
        { x: -200, y: 850 },
        { x: 115, y: 830 },
        { x: 350, y: 840 },
        { x: 545, y: 848 },
        { x: 750, y: 842 },
        { x: 865, y: 615 },
        { x: 945, y: 575 },
        { x: 1015, y: 836 },
        { x: 1140, y: 846 },
        { x: 1280, y: 838 },
        { x: 1335, y: 620 },
        { x: 1410, y: 618 },
        { x: 1455, y: 834 },
        { x: 1555, y: 825 },
        { x: 1665, y: 848 },
        { x: 1960, y: 890 },
        { x: 1960, y: 1140 }
      ];
      // Narrow basalt baffles framing the upper optical corridor (y ≈ 260 stays clear!)
      const upperSpireA = [
        { x: 500, y: -160 },
        { x: 590, y: -160 },
        { x: 572, y: 130 },
        { x: 542, y: 175 },
        { x: 512, y: 128 }
      ];
      const upperSpireB = [
        { x: 905, y: -160 },
        { x: 995, y: -160 },
        { x: 978, y: 135 },
        { x: 948, y: 178 },
        { x: 918, y: 135 }
      ];
      const leftLedge = [
        { x: 300, y: 495 },
        { x: 475, y: 495 },
        { x: 455, y: 548 },
        { x: 326, y: 552 }
      ];

      return {
        leftWall: lWall,
        rightWall: rWall,
        floorRidge: fRidge,
        extraPolys: [upperSpireA, upperSpireB, leftLedge],
        platforms: [leftLedge]
      };
    }

    if (levelId === 3 || levelId === 4) {
      // Level 3 & Level 4: Expanded 1600×900 multi-platform abyssal trench
      // featuring 3 reflectors (R2 is a dichroic 50/50 beam-splitter!) and 2 solar receivers!
      const lWall = [
        { x: -180, y: -140 },
        { x: 148, y: -140 },
        { x: 122, y: 95 },
        { x: 96, y: 260 },
        { x: 112, y: 425 },
        { x: 84, y: 580 },
        { x: 124, y: 740 },
        { x: -180, y: 790 }
      ];
      const rWall = [
        { x: 1475, y: -140 },
        { x: 1800, y: -140 },
        { x: 1800, y: 800 },
        { x: 1470, y: 760 },
        { x: 1502, y: 635 },
        { x: 1528, y: 495 },
        { x: 1505, y: 340 },
        { x: 1524, y: 185 },
        { x: 1486, y: 40 }
      ];
      const fRidge = [
        { x: -180, y: 1020 },
        { x: -180, y: 750 },
        { x: 110, y: 726 },
        { x: 315, y: 734 },
        { x: 465, y: 760 },
        { x: 590, y: 718 },
        { x: 675, y: 642 },
        { x: 750, y: 722 },
        { x: 940, y: 722 },
        { x: 1045, y: 762 },
        { x: 1145, y: 660 },
        { x: 1235, y: 728 },
        { x: 1410, y: 728 },
        { x: 1515, y: 748 },
        { x: 1800, y: 785 },
        { x: 1800, y: 1020 }
      ];

      // Elevated basalt platforms framing the expanded multi-level trench
      // positioned cleanly beside the downward optical shafts so both receivers shine unobstructed!
      const leftPlatform = [
        { x: 425, y: 448 },
        { x: 615, y: 448 },
        { x: 590, y: 496 },
        { x: 452, y: 502 }
      ];
      const midPlatform = [
        { x: 615, y: 540 },
        { x: 765, y: 540 },
        { x: 742, y: 586 },
        { x: 638, y: 590 }
      ];
      const rightPlatform = [
        { x: 995, y: 446 },
        { x: 1185, y: 446 },
        { x: 1158, y: 496 },
        { x: 1022, y: 500 }
      ];

      return {
        leftWall: lWall,
        rightWall: rWall,
        floorRidge: fRidge,
        extraPolys: [leftPlatform, midPlatform, rightPlatform],
        platforms: [leftPlatform, midPlatform, rightPlatform]
      };
    }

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

      return { leftWall, rightWall, floorRidge, extraPolys: [ceilingArch], platforms: [] };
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

    return { leftWall, rightWall, floorRidge, extraPolys: [], platforms: [] };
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

  function buildKelpStrands(levelId) {
    const anchors = levelId === 6
      ? [
          { x: 165, y: 924, h: 130, count: 6 },
          { x: 345, y: 938, h: 102, count: 5 },
          { x: 645, y: 934, h: 112, count: 6 },
          { x: 995, y: 932, h: 108, count: 6 },
          { x: 1225, y: 936, h: 100, count: 5 },
          { x: 1525, y: 932, h: 112, count: 6 },
          { x: 1755, y: 785, h: 98, count: 5 }
        ]
      : levelId === 5
      ? [
          { x: 165, y: 832, h: 124, count: 6 },
          { x: 365, y: 842, h: 98, count: 5 },
          { x: 645, y: 844, h: 110, count: 6 },
          { x: 1030, y: 836, h: 106, count: 6 },
          { x: 1255, y: 838, h: 92, count: 5 },
          { x: 1475, y: 832, h: 104, count: 6 },
          { x: 1620, y: 842, h: 118, count: 6 }
        ]
      : levelId >= 3
      ? [
          { x: 176, y: 730, h: 112, count: 6 },
          { x: 214, y: 732, h: 80, count: 5 },
          { x: 440, y: 758, h: 98, count: 6 },
          { x: 616, y: 710, h: 82, count: 5 },
          { x: 1046, y: 760, h: 102, count: 6 },
          { x: 1200, y: 716, h: 84, count: 5 },
          { x: 1444, y: 738, h: 96, count: 6 }
        ]
      : [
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
    if (levelId === 6) {
      return [
        { x: 1715, y: 780 },
        { x: 1625, y: 760 },
        { x: 1585, y: 936 },
        { x: 1455, y: 930 },
        { x: 1365, y: 685 },
        { x: 1300, y: 690 },
        { x: 1245, y: 938 },
        { x: 1110, y: 932 },
        { x: 990, y: 932 },
        { x: 910, y: 645 },
        { x: 825, y: 690 },
        { x: 700, y: 935 },
        { x: 520, y: 930 }
      ];
    }
    if (levelId === 5) {
      return [
        { x: 1545, y: 820 },
        { x: 1455, y: 834 },
        { x: 1410, y: 618 },
        { x: 1335, y: 620 },
        { x: 1280, y: 838 },
        { x: 1140, y: 846 },
        { x: 1015, y: 836 },
        { x: 945, y: 575 },
        { x: 865, y: 615 },
        { x: 750, y: 842 },
        { x: 545, y: 848 }
      ];
    }
    if (levelId >= 3) {
      return [
        { x: 1326, y: 720 },
        { x: 1235, y: 728 },
        { x: 1145, y: 660 },
        { x: 1045, y: 762 },
        { x: 940, y: 722 },
        { x: 845, y: 722 },
        { x: 750, y: 722 },
        { x: 675, y: 642 },
        { x: 590, y: 718 },
        { x: 465, y: 760 },
        { x: 315, y: 734 }
      ];
    }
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
      difficulty: 'BEGINNER',
      minBatteryPct: 20,
      baseScore: 1000,
      parTime: 22,
      energyTarget: 750,
      objectives: [
        'Strike Reflector <strong>R1</strong>',
        'Bounce light onto <strong>R2</strong>',
        'Lock &ge; <strong>20%</strong> battery reserve'
      ]
    },
    2: {
      id: 2,
      title: 'The Abyssal Arch',
      eyebrow: 'LEVEL 2 · 4,210 M',
      difficulty: 'INTERMEDIATE',
      minBatteryPct: 30,
      worldW: 1280,
      worldH: 720,
      baseScore: 1500,
      parTime: 30,
      energyTarget: 1100,
      requiredReflectors: 2,
      objectives: [
        'Strike Reflector <strong>R1</strong>',
        'Thread arch to <strong>R2</strong>',
        'Lock &ge; <strong>30%</strong> battery reserve'
      ]
    },
    3: {
      id: 3,
      title: 'The Twin Basins',
      eyebrow: 'LEVEL 3 · 5,180 M',
      difficulty: 'EXPERT',
      minBatteryPct: 40,
      worldW: 1600,
      worldH: 900,
      baseScore: 2200,
      parTime: 44,
      energyTarget: 1850,
      requiredReflectors: 3,
      minFlux: 0.36, // Both receivers need concentrated sunlight (>= 36% flux)
      strategicBattery: true, // Moving reflectors draws from dual-battery reserve
      objectives: [
        'Align <strong>R1</strong> to Splitter <strong>R2</strong>',
        'Keep flux &ge; <strong>36%</strong> on <strong>S1</strong> &amp; <strong>S2</strong>',
        'Lock &ge; <strong>40%</strong> battery reserve'
      ]
    },
    4: {
      id: 4,
      title: 'The Hadal Trinity',
      eyebrow: 'LEVEL 4 · 6,420 M',
      difficulty: 'MASTER',
      minBatteryPct: 35,
      worldW: 1600,
      worldH: 900,
      baseScore: 3200,
      parTime: 58,
      energyTarget: 2600,
      requiredReflectors: 3,
      minFlux: 0.25, // 3-way split across R2 & R3 shares sunlight across S1, S2 & S3
      strategicBattery: true,
      driftCurrent: 22, // Strong abyssal cross-current pushing active rig/reflectors
      objectives: [
        'Route <strong>R1</strong> &rarr; <strong>R2&#8858;</strong> &rarr; <strong>R3&#8858;</strong>',
        'Activate all 3: <strong>S1</strong>, <strong>S2</strong> &amp; <strong>S3</strong>',
        'Lock &ge; <strong>35%</strong> battery reserve'
      ]
    },
    5: {
      id: 5,
      title: 'The Abyssal Labyrinth',
      eyebrow: 'LEVEL 5 · 8,120 M',
      difficulty: 'ABYSSAL',
      minBatteryPct: 30,
      worldW: 1760,
      worldH: 980,
      baseScore: 4500,
      parTime: 78,
      energyTarget: 3600,
      requiredReflectors: 5,
      minFlux: 0.22,
      strategicBattery: true,
      driftCurrent: 28,
      objectives: [
        'Link all 5 mirrors (<strong>R1&ndash;R5</strong>)',
        'Power all 3 separated receivers',
        'Lock &ge; <strong>30%</strong> battery reserve'
      ]
    },
    6: {
      id: 6,
      title: 'The Hadal Citadel',
      eyebrow: 'FINAL LEVEL · 9,840 M',
      difficulty: 'GAUNTLET',
      minBatteryPct: 25,
      batteryCap: 150, // Capped dual-battery reserve (Cell A max 50%, Cell B max 100%)
      requireSolarForRecharge: true,
      noHazardEntry: true, // Must activate all 4 receivers WITHOUT entering a crushing zone
      worldW: 1920,
      worldH: 1080,
      baseScore: 7500,
      parTime: 86,
      energyTarget: 4800,
      requiredReflectors: 6,
      minFlux: 0.16, // 4-way split across R2, R4 & R5 shares sunlight across S1–S4
      strategicBattery: true,
      driftCurrent: 36,
      objectives: [
        'Power all 4 receivers (<strong>S1&ndash;S4</strong>) together',
        'Unlock the <strong>Final Energy Core</strong>',
        '<strong>ZERO</strong> crushing zone breaches'
      ]
    }
  };

  const ACHIEVEMENTS = [
    { id: 'first_light', icon: '\u2728', title: 'First Light', desc: 'Complete Level 1: The Trench Gate' },
    { id: 'arch_navigator', icon: '\u2693', title: 'Arch Navigator', desc: 'Complete Level 2 & unlock Level 3' },
    { id: 'twin_master', icon: '\u2600', title: 'Twin Basins Master', desc: 'Energize both receivers in Level 3' },
    { id: 'hadal_trinity', icon: '\u2726', title: 'Hadal Trinity', desc: 'Activate all 3 Solar Receivers in Level 4' },
    { id: 'labyrinth_legend', icon: '\uD83D\uDC51', title: 'Labyrinth Legend', desc: 'Conquer Level 5 with 5 reflectors & 3 receivers' },
    { id: 'gauntlet_sovereign', icon: '\uD83D\uDEE1', title: 'Gauntlet Sovereign', desc: 'Clear Level 6 with zero crushing-zone breaches' },
    { id: 'citadel_core_master', icon: '\u2734', title: 'Citadel Core Master', desc: 'Unlock and charge the Final Energy Core in Level 6' },
    { id: 'energy_saver', icon: '\u26A1', title: 'Energy Saver', desc: 'Finish any level with \u2265 75% battery reserve' },
    { id: 'speed_diver', icon: '\u23F1', title: 'Speed Diver', desc: 'Finish any level under par time' }
  ];

  function loadAchievements() {
    try {
      const raw = global.localStorage.getItem('nautilus_catoptric_achievements_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveAchievements(list) {
    try {
      global.localStorage.setItem('nautilus_catoptric_achievements_v1', JSON.stringify(list));
    } catch (err) {}
  }

  function createDefaultEntities(levelId) {
    if (levelId === 6) {
      // Final Environment: 6 Reflectors (R2, R4 & R5 dichroic splitters) -> 4 Solar Receivers!
      // Rig -> R1 -> R2 SPLIT -> (R3 -> S1) AND (R4 SPLIT -> (S2) AND (R5 SPLIT -> (S3) AND (R6 -> S4)))
      const rigPos = { x: 170, y: 740 };
      const r1Pos = { x: 360, y: 270 };
      const r2Pos = { x: 700, y: 270 };
      const r3Pos = { x: 700, y: 610 };
      const r4Pos = { x: 1110, y: 270 };
      const r5Pos = { x: 1455, y: 270 };
      const r6Pos = { x: 1715, y: 270 };
      const s1Pos = { x: 520, y: 845 };
      const s2Pos = { x: 1110, y: 840 };
      const s3Pos = { x: 1455, y: 835 };
      const s4Pos = { x: 1715, y: 705 };

      const aimToR1 = Math.atan2(r1Pos.y - (rigPos.y - 4), r1Pos.x - rigPos.x);
      const idealR1 = G.idealMirrorAngle({ x: rigPos.x, y: rigPos.y - 4 }, r1Pos, r2Pos);
      const idealR2 = G.idealMirrorAngle(r1Pos, r2Pos, r3Pos);
      const idealR3 = G.idealMirrorAngle(r2Pos, r3Pos, s1Pos);
      const idealR4 = G.idealMirrorAngle(r2Pos, r4Pos, s2Pos);
      const idealR5 = G.idealMirrorAngle(r4Pos, r5Pos, s3Pos);
      const idealR6 = G.idealMirrorAngle(r5Pos, r6Pos, s4Pos);

      const receivers = [
        { id: 'S1', label: 'BASIN S1', x: s1Pos.x, y: s1Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 0.0, glowPulse: 0, pedestalY: 930, wallMount: false, wallMountX: 0 },
        { id: 'S2', label: 'BASIN S2', x: s2Pos.x, y: s2Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 0.8, glowPulse: 0, pedestalY: 932, wallMount: false, wallMountX: 0 },
        { id: 'S3', label: 'BASIN S3', x: s3Pos.x, y: s3Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 1.6, glowPulse: 0, pedestalY: 930, wallMount: false, wallMountX: 0 },
        { id: 'S4', label: 'CITADEL S4', x: s4Pos.x, y: s4Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 2.4, glowPulse: 0, pedestalY: 785, wallMount: false, wallMountX: 0 }
      ];

      return {
        rig: { x: rigPos.x, y: rigPos.y, vx: 0, vy: 0, radius: 28, aimAngle: aimToR1, targetAimAngle: aimToR1, angVel: 0, tilt: 0, thrustDirX: 0, thrustDirY: 0, bobPhase: 0, propPhase: 0 },
        reflectors: [
          { id: 'R1', label: 'R1', x: r1Pos.x, y: r1Pos.y, targetX: r1Pos.x, targetY: r1Pos.y, vx: 0, vy: 0, angle: idealR1 - 0.07, targetAngle: idealR1 - 0.07, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 372, anchorY: 520, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R2', label: 'R2', x: r2Pos.x, y: r2Pos.y, targetX: r2Pos.x, targetY: r2Pos.y, vx: 0, vy: 0, angle: idealR2 + 0.11, targetAngle: idealR2 + 0.11, angVel: 0, halfLength: 58, handleDist: 74, splitter: true, hitGlow: 0, hitPoint: null, anchorX: 700, anchorY: 935, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R3', label: 'R3', x: r3Pos.x, y: r3Pos.y, targetX: r3Pos.x, targetY: r3Pos.y, vx: 0, vy: 0, angle: idealR3 - 0.12, targetAngle: idealR3 - 0.12, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 700, anchorY: 935, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R4', label: 'R4', x: r4Pos.x, y: r4Pos.y, targetX: r4Pos.x, targetY: r4Pos.y, vx: 0, vy: 0, angle: idealR4 + 0.11, targetAngle: idealR4 + 0.11, angVel: 0, halfLength: 58, handleDist: 74, splitter: true, hitGlow: 0, hitPoint: null, anchorX: 1110, anchorY: 932, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R5', label: 'R5', x: r5Pos.x, y: r5Pos.y, targetX: r5Pos.x, targetY: r5Pos.y, vx: 0, vy: 0, angle: idealR5 - 0.12, targetAngle: idealR5 - 0.12, angVel: 0, halfLength: 58, handleDist: 74, splitter: true, hitGlow: 0, hitPoint: null, anchorX: 1455, anchorY: 930, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R6', label: 'R6', x: r6Pos.x, y: r6Pos.y, targetX: r6Pos.x, targetY: r6Pos.y, vx: 0, vy: 0, angle: idealR6 + 0.14, targetAngle: idealR6 + 0.14, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 1715, anchorY: 780, thrustDirX: 0, thrustDirY: 0 }
        ],
        receiver: receivers[0],
        receivers,
        reflectorPads: [
          { x: 372, y: 520, label: 'P1' },
          { x: 905, y: 458, label: 'P2' },
          { x: 1290, y: 468, label: 'P3' },
          { x: 1332, y: 685, label: 'P4' }
        ]
      };
    }

    if (levelId === 5) {
      // Level 5: "The Abyssal Labyrinth"
      // Rig -> R1 -> R2 SPLIT -> (R3 -> S1) AND (R4 SPLIT -> (S2) AND (R5 -> S3))
      const rigPos = { x: 175, y: 690 };
      const r1Pos = { x: 375, y: 260 };
      const r2Pos = { x: 725, y: 260 };
      const r3Pos = { x: 725, y: 580 };
      const r4Pos = { x: 1160, y: 260 };
      const r5Pos = { x: 1485, y: 260 };
      const s1Pos = { x: 545, y: 775 };
      const s2Pos = { x: 1140, y: 770 };
      const s3Pos = { x: 1545, y: 745 };

      const aimToR1 = Math.atan2(r1Pos.y - (rigPos.y - 4), r1Pos.x - rigPos.x);
      const idealR1 = G.idealMirrorAngle({ x: rigPos.x, y: rigPos.y - 4 }, r1Pos, r2Pos);
      const idealR2 = G.idealMirrorAngle(r1Pos, r2Pos, r3Pos);
      const idealR3 = G.idealMirrorAngle(r2Pos, r3Pos, s1Pos);
      const idealR4 = G.idealMirrorAngle(r2Pos, r4Pos, s2Pos);
      const idealR5 = G.idealMirrorAngle(r4Pos, r5Pos, s3Pos);

      const receivers = [
        { id: 'S1', label: 'BASIN S1', x: s1Pos.x, y: s1Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 0, glowPulse: 0, pedestalY: 848, wallMount: false, wallMountX: 0 },
        { id: 'S2', label: 'BASIN S2', x: s2Pos.x, y: s2Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 1.0, glowPulse: 0, pedestalY: 846, wallMount: false, wallMountX: 0 },
        { id: 'S3', label: 'BASIN S3', x: s3Pos.x, y: s3Pos.y, hitRadius: 34, charge: 0, receiving: false, completed: false, petalAngle: 2.0, glowPulse: 0, pedestalY: 825, wallMount: false, wallMountX: 0 }
      ];

      return {
        rig: { x: rigPos.x, y: rigPos.y, vx: 0, vy: 0, radius: 28, aimAngle: aimToR1, targetAimAngle: aimToR1, angVel: 0, tilt: 0, thrustDirX: 0, thrustDirY: 0, bobPhase: 0, propPhase: 0 },
        reflectors: [
          { id: 'R1', label: 'R1', x: r1Pos.x, y: r1Pos.y, targetX: r1Pos.x, targetY: r1Pos.y, vx: 0, vy: 0, angle: idealR1 - 0.08, targetAngle: idealR1 - 0.08, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 388, anchorY: 495, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R2', label: 'R2', x: r2Pos.x, y: r2Pos.y, targetX: r2Pos.x, targetY: r2Pos.y, vx: 0, vy: 0, angle: idealR2 + 0.12, targetAngle: idealR2 + 0.12, angVel: 0, halfLength: 58, handleDist: 74, splitter: true, hitGlow: 0, hitPoint: null, anchorX: 725, anchorY: 842, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R3', label: 'R3', x: r3Pos.x, y: r3Pos.y, targetX: r3Pos.x, targetY: r3Pos.y, vx: 0, vy: 0, angle: idealR3 - 0.14, targetAngle: idealR3 - 0.14, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 725, anchorY: 842, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R4', label: 'R4', x: r4Pos.x, y: r4Pos.y, targetX: r4Pos.x, targetY: r4Pos.y, vx: 0, vy: 0, angle: idealR4 + 0.12, targetAngle: idealR4 + 0.12, angVel: 0, halfLength: 58, handleDist: 74, splitter: true, hitGlow: 0, hitPoint: null, anchorX: 1140, anchorY: 846, thrustDirX: 0, thrustDirY: 0 },
          { id: 'R5', label: 'R5', x: r5Pos.x, y: r5Pos.y, targetX: r5Pos.x, targetY: r5Pos.y, vx: 0, vy: 0, angle: idealR5 - 0.15, targetAngle: idealR5 - 0.15, angVel: 0, halfLength: 56, handleDist: 72, splitter: false, hitGlow: 0, hitPoint: null, anchorX: 1485, anchorY: 834, thrustDirX: 0, thrustDirY: 0 }
        ],
        receiver: receivers[0],
        receivers,
        reflectorPads: [
          { x: 388, y: 495, label: 'P1' },
          { x: 910, y: 575, label: 'P2' },
          { x: 1372, y: 618, label: 'P3' }
        ]
      };
    }

    if (levelId === 4) {
      // Level 4: "The Hadal Trinity" — 3 interconnected reflectors (R2 & R3 are BOTH dichroic splitters!)
      // powering 3 Solar Receivers simultaneously (S1, S2 & wall-mounted S3)!
      const rigPos = { x: 185, y: 620 };
      const r1Pos = { x: 435, y: 310 };
      const r2Pos = { x: 835, y: 310 };
      const r3Pos = { x: 1215, y: 310 };
      const s1Pos = { x: 815, y: 650 };
      const s2Pos = { x: 1185, y: 650 };
      const s3Pos = { x: 1430, y: 310 };

      const aimToR1 = Math.atan2(r1Pos.y - (rigPos.y - 4), r1Pos.x - rigPos.x);
      const idealR1 = G.idealMirrorAngle({ x: rigPos.x, y: rigPos.y - 4 }, r1Pos, r2Pos);
      const idealR2 = G.idealMirrorAngle(r1Pos, r2Pos, s1Pos);
      const idealR3 = G.idealMirrorAngle(r2Pos, r3Pos, s2Pos);

      const receivers = [
        {
          id: 'S1',
          label: 'RECEIVER S1',
          x: s1Pos.x,
          y: s1Pos.y,
          hitRadius: 34,
          charge: 0,
          receiving: false,
          completed: false,
          petalAngle: 0,
          glowPulse: 0,
          pedestalY: 722,
          wallMount: false,
          wallMountX: 0
        },
        {
          id: 'S2',
          label: 'RECEIVER S2',
          x: s2Pos.x,
          y: s2Pos.y,
          hitRadius: 34,
          charge: 0,
          receiving: false,
          completed: false,
          petalAngle: 1.0,
          glowPulse: 0,
          pedestalY: 728,
          wallMount: false,
          wallMountX: 0
        },
        {
          id: 'S3',
          label: 'RECEIVER S3',
          x: s3Pos.x,
          y: s3Pos.y,
          hitRadius: 34,
          charge: 0,
          receiving: false,
          completed: false,
          petalAngle: 2.1,
          glowPulse: 0,
          pedestalY: 728,
          wallMount: true,
          wallMountX: 1512
        }
      ];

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
            angle: idealR1 - 0.09,
            targetAngle: idealR1 - 0.09,
            angVel: 0,
            halfLength: 56,
            handleDist: 72,
            splitter: false,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 520,
            anchorY: 448,
            thrustDirX: 0,
            thrustDirY: 0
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
            angle: idealR2 + 0.14,
            targetAngle: idealR2 + 0.14,
            angVel: 0,
            halfLength: 58,
            handleDist: 74,
            splitter: true,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 938,
            anchorY: 722,
            thrustDirX: 0,
            thrustDirY: 0
          },
          {
            id: 'R3',
            label: 'R3',
            x: r3Pos.x,
            y: r3Pos.y,
            targetX: r3Pos.x,
            targetY: r3Pos.y,
            vx: 0,
            vy: 0,
            angle: idealR3 - 0.16,
            targetAngle: idealR3 - 0.16,
            angVel: 0,
            halfLength: 58,
            handleDist: 74,
            splitter: true,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 1245,
            anchorY: 728,
            thrustDirX: 0,
            thrustDirY: 0
          }
        ],
        receiver: receivers[0],
        receivers,
        reflectorPads: [
          { x: 520, y: 448, label: 'P1' },
          { x: 690, y: 540, label: 'P2' },
          { x: 1090, y: 446, label: 'P3' },
          { x: 1145, y: 660, label: 'P4' }
        ]
      };
    }

    if (levelId === 3) {
      const rigPos = { x: 210, y: 605 };
      const r1Pos = { x: 465, y: 290 };
      const r2Pos = { x: 895, y: 295 };
      // Exact collinear Y along R1->R2 line: 295 + (1265-895)*(5/430) = 299.3
      const r3Pos = { x: 1265, y: 299 };
      const s1Pos = { x: 855, y: 648 };
      const s2Pos = { x: 1322, y: 656 };

      const aimToR1 = Math.atan2(r1Pos.y - (rigPos.y - 4), r1Pos.x - rigPos.x);
      const idealR1 = G.idealMirrorAngle({ x: rigPos.x, y: rigPos.y - 4 }, r1Pos, r2Pos);
      const idealR2 = G.idealMirrorAngle(r1Pos, r2Pos, s1Pos);
      const idealR3 = G.idealMirrorAngle(r2Pos, r3Pos, s2Pos);

      const receivers = [
        {
          id: 'S1',
          label: 'RECEIVER S1',
          x: s1Pos.x,
          y: s1Pos.y,
          hitRadius: 34,
          charge: 0,
          receiving: false,
          completed: false,
          petalAngle: 0,
          glowPulse: 0,
          pedestalY: 722,
          wallMount: false,
          wallMountX: 0
        },
        {
          id: 'S2',
          label: 'RECEIVER S2',
          x: s2Pos.x,
          y: s2Pos.y,
          hitRadius: 34,
          charge: 0,
          receiving: false,
          completed: false,
          petalAngle: 1.1,
          glowPulse: 0,
          pedestalY: 728,
          wallMount: false,
          wallMountX: 0
        }
      ];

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
            angle: idealR1 - 0.08,
            targetAngle: idealR1 - 0.08,
            angVel: 0,
            halfLength: 56,
            handleDist: 72,
            splitter: false,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 520,
            anchorY: 448,
            thrustDirX: 0,
            thrustDirY: 0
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
            angle: idealR2 - 0.14,
            targetAngle: idealR2 - 0.14,
            angVel: 0,
            halfLength: 58,
            handleDist: 74,
            splitter: true,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 938,
            anchorY: 722,
            thrustDirX: 0,
            thrustDirY: 0
          },
          {
            id: 'R3',
            label: 'R3',
            x: r3Pos.x,
            y: r3Pos.y,
            targetX: r3Pos.x,
            targetY: r3Pos.y,
            vx: 0,
            vy: 0,
            angle: idealR3 + 0.15,
            targetAngle: idealR3 + 0.15,
            angVel: 0,
            halfLength: 56,
            handleDist: 72,
            splitter: false,
            hitGlow: 0,
            hitPoint: null,
            anchorX: 1245,
            anchorY: 728,
            thrustDirX: 0,
            thrustDirY: 0
          }
        ],
        receiver: receivers[0],
        receivers,
        reflectorPads: [
          { x: 520, y: 448, label: 'P1' },
          { x: 690, y: 540, label: 'P2' },
          { x: 1090, y: 446, label: 'P3' },
          { x: 1145, y: 660, label: 'P4' }
        ]
      };
    }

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
        id: 'S1',
        label: 'SOLAR RECEIVER',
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
      },
      receivers: null,
      reflectorPads: []
    };
  }

  function createDepthZones(levelId) {
    if (levelId === 6) {
      // Final Environment: 5 dangerous crushing depth gradients (3 vertical + 2 horizontal surges)
      return [
        { id: 'DZ1', axis: 'x', x: 520, basePos: 520, sweepAmp: 120, sweepSpeed: 0.44, width: 134, phase: 0.0, cycleDur: 10.8, warnStart: 3.0, activeStart: 5.5, recedeStart: 9.2, drainRate: 36, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE I' },
        { id: 'DZ2', axis: 'x', x: 920, basePos: 920, sweepAmp: 138, sweepSpeed: 0.48, width: 138, phase: 3.6, cycleDur: 10.8, warnStart: 3.0, activeStart: 5.5, recedeStart: 9.2, drainRate: 36, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE II' },
        { id: 'DZ3', axis: 'x', x: 1315, basePos: 1315, sweepAmp: 125, sweepSpeed: 0.52, width: 136, phase: 7.2, cycleDur: 10.8, warnStart: 3.0, activeStart: 5.5, recedeStart: 9.2, drainRate: 36, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE III' },
        { id: 'DZ4', axis: 'y', y: 420, basePos: 420, sweepAmp: 58, sweepSpeed: 0.36, width: 94, phase: 1.8, cycleDur: 12.6, warnStart: 4.2, activeStart: 6.8, recedeStart: 10.8, drainRate: 32, state: 'clear', intensity: 0, countdown: 0, label: 'UPPER SURGE' },
        { id: 'DZ5', axis: 'y', y: 740, basePos: 740, sweepAmp: 52, sweepSpeed: 0.38, width: 96, phase: 6.2, cycleDur: 12.6, warnStart: 4.2, activeStart: 6.8, recedeStart: 10.8, drainRate: 32, state: 'clear', intensity: 0, countdown: 0, label: 'ABYSSAL SURGE' }
      ];
    }
    if (levelId === 5) {
      return [
        { id: 'DZ1', axis: 'x', x: 560, basePos: 560, sweepAmp: 120, sweepSpeed: 0.42, width: 132, phase: 0.0, cycleDur: 11.8, warnStart: 3.8, activeStart: 6.4, recedeStart: 10.2, drainRate: 30, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE I' },
        { id: 'DZ2', axis: 'x', x: 980, basePos: 980, sweepAmp: 135, sweepSpeed: 0.46, width: 136, phase: 4.0, cycleDur: 11.8, warnStart: 3.8, activeStart: 6.4, recedeStart: 10.2, drainRate: 30, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE II' },
        { id: 'DZ3', axis: 'x', x: 1360, basePos: 1360, sweepAmp: 120, sweepSpeed: 0.50, width: 132, phase: 8.0, cycleDur: 11.8, warnStart: 3.8, activeStart: 6.4, recedeStart: 10.2, drainRate: 30, state: 'clear', intensity: 0, countdown: 0, label: 'PRESSURE GATE III' }
      ];
    }
    // Level 4: Harder environmental pressure — 2 rapid vertical fronts + 1 rising horizontal surge
    if (levelId === 4) {
      return [
        {
          id: 'DZ1',
          axis: 'x',
          x: 640,
          basePos: 640,
          sweepAmp: 190,
          sweepSpeed: 0.44,
          width: 148,
          phase: 0.0,
          cycleDur: 11.2,
          warnStart: 3.4,
          activeStart: 5.9,
          recedeStart: 9.8,
          drainRate: 34,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'CRUSHING FRONT I'
        },
        {
          id: 'DZ2',
          axis: 'x',
          x: 1140,
          basePos: 1140,
          sweepAmp: 160,
          sweepSpeed: 0.48,
          width: 144,
          phase: 5.6,
          cycleDur: 11.2,
          warnStart: 3.4,
          activeStart: 5.9,
          recedeStart: 9.8,
          drainRate: 34,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'CRUSHING FRONT II'
        },
        {
          id: 'DZ3',
          axis: 'y',
          y: 520,
          basePos: 520,
          sweepAmp: 62,
          sweepSpeed: 0.34,
          width: 108,
          phase: 2.8,
          cycleDur: 13.0,
          warnStart: 4.5,
          activeStart: 7.2,
          recedeStart: 11.4,
          drainRate: 26,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'HADAL SURGE'
        }
      ];
    }
    // Crushing abyssal depth gradients that telegraph BEFORE sweeping active!
    if (levelId >= 3) {
      return [
        {
          id: 'DZ1',
          axis: 'x',
          x: 680,
          basePos: 680,
          sweepAmp: 170,
          sweepSpeed: 0.36,
          width: 142,
          phase: 0.0,
          cycleDur: 13.0,
          warnStart: 4.5,
          activeStart: 7.2,
          recedeStart: 11.4,
          drainRate: 28,
          state: 'clear', // 'clear' | 'warn' | 'active' | 'recede'
          intensity: 0,
          countdown: 0,
          label: 'CRUSHING FRONT I'
        },
        {
          id: 'DZ2',
          axis: 'x',
          x: 1110,
          basePos: 1110,
          sweepAmp: 140,
          sweepSpeed: 0.42,
          width: 138,
          phase: 6.4,
          cycleDur: 13.0,
          warnStart: 4.5,
          activeStart: 7.2,
          recedeStart: 11.4,
          drainRate: 28,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'CRUSHING FRONT II'
        }
      ];
    }
    if (levelId === 2) {
      return [
        {
          id: 'DZ1',
          axis: 'x',
          x: 690,
          basePos: 690,
          sweepAmp: 155,
          sweepSpeed: 0.32,
          width: 128,
          phase: 1.5,
          cycleDur: 14.0,
          warnStart: 5.0,
          activeStart: 7.8,
          recedeStart: 12.2,
          drainRate: 22,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'PRESSURE FRONT'
        },
        {
          id: 'DZ2',
          axis: 'y',
          y: 500,
          basePos: 500,
          sweepAmp: 46,
          sweepSpeed: 0.28,
          width: 98,
          phase: 7.2,
          cycleDur: 14.0,
          warnStart: 5.2,
          activeStart: 8.0,
          recedeStart: 12.4,
          drainRate: 20,
          state: 'clear',
          intensity: 0,
          countdown: 0,
          label: 'DEEP SURGE'
        }
      ];
    }
    return [
      {
        id: 'DZ1',
        axis: 'x',
        x: 685,
        basePos: 685,
        sweepAmp: 130,
        sweepSpeed: 0.26,
        width: 118,
        phase: 2.0,
        cycleDur: 15.0,
        warnStart: 5.5,
        activeStart: 8.5,
        recedeStart: 13.0,
        drainRate: 16,
        state: 'clear',
        intensity: 0,
        countdown: 0,
        label: 'PRESSURE GRADIENT'
      }
    ];
  }

  function createMovingObstacles(levelId) {
    if (levelId === 6) {
      return [
        { id: 'OB1', label: 'SHUTTER A', x: 520, y: 315, baseX: 520, baseY: 315, w: 26, h: 90, ampX: 0, ampY: 118, speed: 0.64, phase: 0.0, blocking: false },
        { id: 'OB2', label: 'SHUTTER B', x: 905, y: 315, baseX: 905, baseY: 315, w: 26, h: 90, ampX: 0, ampY: 118, speed: 0.70, phase: 2.0, blocking: false },
        { id: 'OB3', label: 'SHUTTER C', x: 1290, y: 315, baseX: 1290, baseY: 315, w: 26, h: 88, ampX: 0, ampY: 114, speed: 0.74, phase: 4.0, blocking: false },
        { id: 'OB4', label: 'SWEEP BAFFLE', x: 1280, y: 690, baseX: 1280, baseY: 690, w: 88, h: 24, ampX: 255, ampY: 0, speed: 0.44, phase: 1.5, blocking: false }
      ];
    }
    if (levelId === 5) {
      return [
        { id: 'OB1', label: 'SHUTTER A', x: 546, y: 315, baseX: 546, baseY: 315, w: 26, h: 86, ampX: 0, ampY: 112, speed: 0.58, phase: 0.0, blocking: false },
        { id: 'OB2', label: 'SHUTTER B', x: 948, y: 315, baseX: 948, baseY: 315, w: 26, h: 86, ampX: 0, ampY: 112, speed: 0.64, phase: 2.1, blocking: false },
        { id: 'OB3', label: 'SHUTTER C', x: 1325, y: 310, baseX: 1325, baseY: 310, w: 26, h: 84, ampX: 0, ampY: 104, speed: 0.68, phase: 4.1, blocking: false }
      ];
    }
    if (levelId === 4) {
      return [
        { id: 'OB1', label: 'SHUTTER A', x: 635, y: 270, baseX: 635, baseY: 270, w: 26, h: 90, ampX: 0, ampY: 114, speed: 0.62, phase: 0.0, blocking: false },
        { id: 'OB2', label: 'SHUTTER B', x: 1025, y: 275, baseX: 1025, baseY: 275, w: 26, h: 88, ampX: 0, ampY: 112, speed: 0.68, phase: 2.2, blocking: false },
        { id: 'OB3', label: 'SHUTTER C', x: 1326, y: 310, baseX: 1326, baseY: 310, w: 24, h: 82, ampX: 0, ampY: 96, speed: 0.72, phase: 4.3, blocking: false },
        { id: 'OB4', label: 'CROSS-BAFFLE', x: 995, y: 505, baseX: 995, baseY: 505, w: 84, h: 24, ampX: 235, ampY: 0, speed: 0.42, phase: 1.4, blocking: false }
      ];
    }
    // Opaque riveted ballast shutters that drift across reflection lanes
    // requiring players to time shots or adjust reflector positions/angles!
    if (levelId === 3) {
      return [
        {
          id: 'OB1',
          label: 'SHUTTER A',
          x: 682,
          y: 255,
          baseX: 682,
          baseY: 255,
          w: 28,
          h: 96,
          ampX: 0,
          ampY: 112,
          speed: 0.56,
          phase: 0.0,
          blocking: false
        },
        {
          id: 'OB2',
          label: 'SHUTTER B',
          x: 1082,
          y: 265,
          baseX: 1082,
          baseY: 265,
          w: 28,
          h: 92,
          ampX: 0,
          ampY: 104,
          speed: 0.64,
          phase: 2.8,
          blocking: false
        }
      ];
    }
    if (levelId === 2) {
      return [
        {
          id: 'OB1',
          label: 'SHUTTER A',
          x: 650,
          y: 344,
          baseX: 650,
          baseY: 344,
          w: 24,
          h: 72,
          ampX: 0,
          ampY: 64,
          speed: 0.52,
          phase: 1.1,
          blocking: false
        },
        {
          id: 'OB2',
          label: 'SHUTTER B',
          x: 976,
          y: 274,
          baseX: 976,
          baseY: 274,
          w: 22,
          h: 58,
          ampX: 48,
          ampY: 26,
          speed: 0.48,
          phase: 3.4,
          blocking: false
        }
      ];
    }
    return [
      {
        id: 'OB1',
        label: 'BALLAST SHUTTER',
        x: 712,
        y: 204,
        baseX: 712,
        baseY: 204,
        w: 26,
        h: 88,
        ampX: 0,
        ampY: 108,
        speed: 0.44,
        phase: 0.6,
        blocking: false
      }
    ];
  }

  function loadBestGrades() {
    try {
      const raw = global.localStorage.getItem('nautilus_catoptric_grades_v1');
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function saveBestGrades(grades) {
    try {
      global.localStorage.setItem('nautilus_catoptric_grades_v1', JSON.stringify(grades));
    } catch (err) {}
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
      evalRank: 'A',
      evalEfficiency: 0,
      evalTimePace: 0,
      justUnlockedLevel2: false,
      justUnlockedLevel3: false,
      justUnlockedLevel4: false,
      justUnlockedLevel5: false,
      justUnlockedLevel6: false,
      zoneBreached: false,
      needsBothWarning: false,
      solved: false,
      celebrateFlash: 0
    };
  }

  function loadMaxUnlockedLevel() {
    try {
      const saved = parseInt(global.localStorage.getItem('nautilus_catoptric_progress_v1') || '1', 10);
      return saved >= 6 ? 6 : saved >= 5 ? 5 : saved >= 4 ? 4 : saved >= 3 ? 3 : saved >= 2 ? 2 : 1;
    } catch (err) {
      return 1;
    }
  }

  function saveMaxUnlockedLevel(level) {
    try {
      global.localStorage.setItem('nautilus_catoptric_progress_v1', String(level));
    } catch (err) {}
  }

  function loadBestSurvival() {
    try {
      const v = parseFloat(global.localStorage.getItem('nautilus_catoptric_survival_best_v1') || '0');
      return isFinite(v) && v > 0 ? v : 0;
    } catch (err) {
      return 0;
    }
  }

  function loadScoreMap(key) {
    try {
      const raw = global.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function saveScoreMap(key, map) {
    try {
      global.localStorage.setItem(key, JSON.stringify(map));
    } catch (err) {}
  }

  function saveBestSurvival(sec) {
    try {
      global.localStorage.setItem('nautilus_catoptric_survival_best_v1', String(sec));
    } catch (err) {}
  }

  function createInitialState(levelId) {
    const activeLevel = levelId === 6 ? 6 : levelId === 5 ? 5 : levelId === 4 ? 4 : levelId === 3 ? 3 : levelId === 2 ? 2 : 1;
    const def = LEVELS[activeLevel] || LEVELS[1];
    const startCap = def.batteryCap || 200;
    const initCellA = Math.min(100, Math.max(0, startCap - 100));
    const initCellB = Math.min(100, startCap);
    const trench = buildTrenchGeometry(activeLevel);
    const entities = createDefaultEntities(activeLevel);
    const particles = buildParticles();
    const colliders = [trench.leftWall, trench.rightWall, trench.floorRidge].concat(trench.extraPolys);
    const receivers = entities.receivers || [entities.receiver];

    return {
      time: 0,
      levelId: activeLevel,
      worldW: def.worldW || 1280,
      worldH: def.worldH || 720,
      maxUnlockedLevel: loadMaxUnlockedLevel(),
      achievements: loadAchievements(),
      bestGrades: loadBestGrades(),
      bestScores: loadScoreMap('nautilus_catoptric_scores_v1'),
      bestTimes: loadScoreMap('nautilus_catoptric_times_v1'),
      survivalMode: false,
      survivalTime: 0,
      survivalBest: loadBestSurvival(),
      survivalFailed: false,
      survivalDrainRate: 0,
      trench,
      colliders,
      reflectorPads: entities.reflectorPads || [],
      parallax: buildParallaxRidges(),
      kelp: buildKelpStrands(activeLevel),
      conduit: createConduitPath(activeLevel),
      vents: activeLevel === 3
        ? [
            { x: 675, y: 660, radius: 14, phase: 0.5 },
            { x: 1145, y: 676, radius: 13, phase: 1.9 }
          ]
        : [
            { x: 492, y: 545, radius: 14, phase: 0.4 },
            { x: 824, y: 582, radius: 12, phase: 2.1 }
          ],
      submarine: {
        baseX: activeLevel >= 3 ? 802 : 642,
        baseY: activeLevel >= 3 ? 582 : activeLevel === 2 ? 342 : 318,
        x: activeLevel >= 3 ? 802 : 642,
        y: activeLevel >= 3 ? 582 : activeLevel === 2 ? 342 : 318,
        scale: activeLevel >= 3 ? 1.05 : activeLevel === 2 ? 0.84 : 0.96,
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
      receiver: receivers[0],
      receivers,
      beam: null,
      prevHitIds: new Set(),
      selectedId: 'rig', // 'rig' | 'R1' | 'R2' | 'R3'
      hovered: null,
      drag: null,
      pointerWorld: { x: entities.reflectors[0].x, y: entities.reflectors[0].y, active: false },
      autoAlignActive: false,
      precisionMode: false,
      battery: {
        cellA: initCellA, // 0..100
        cellB: initCellB, // 0..100
        maxTotal: startCap,
        dashCharges: 3, // max 3 rapid-reposition dash pips
        dashMaxCharges: 3,
        dashRegenTimer: 0,
        shieldGrace: 0, // brief hydro-shield grace after dashing out of pressure zone
        boosting: false,
        dashCooldown: 0,
        dashTimer: 0,
        rechargeDelay: 0,
        recharging: false,
        depleted: false
      },
      dashRings: [],
      dashTrails: [],
      depthZones: createDepthZones(activeLevel),
      movingObstacles: createMovingObstacles(activeLevel),
      depthHazardActive: false,
      depthHazardState: 'clear', // 'clear' | 'warn' | 'crushing'
      energyCore: activeLevel === 6
        ? { active: true, x: 1110, y: 585, radius: 52, unlocked: false, charge: 0, angle: 0, completed: false }
        : { active: false, x: 1110, y: 585, radius: 52, unlocked: false, charge: 0, angle: 0, completed: false },
      puzzle: makePuzzleState(activeLevel)
    };
  }

  function loadLevel(state, levelId) {
    const nextId = levelId === 6 ? 6 : levelId === 5 ? 5 : levelId === 4 ? 4 : levelId === 3 ? 3 : levelId === 2 ? 2 : 1;
    const def = LEVELS[nextId] || LEVELS[1];
    const startCap = def.batteryCap || 200;
    const initCellA = Math.min(100, Math.max(0, startCap - 100));
    const initCellB = Math.min(100, startCap);
    const trench = buildTrenchGeometry(nextId);
    const fresh = createDefaultEntities(nextId);
    const receivers = fresh.receivers || [fresh.receiver];
    state.levelId = nextId;
    state.worldW = def.worldW || 1280;
    state.worldH = def.worldH || 720;
    state.trench = trench;
    state.colliders = [trench.leftWall, trench.rightWall, trench.floorRidge].concat(trench.extraPolys);
    state.reflectorPads = fresh.reflectorPads || [];
    state.kelp = buildKelpStrands(nextId);
    state.conduit = createConduitPath(nextId);
    state.depthZones = createDepthZones(nextId);
    state.movingObstacles = createMovingObstacles(nextId);
    state.depthHazardActive = false;
    state.depthHazardState = 'clear';
    state.energyCore = nextId === 6
      ? { active: true, x: 1110, y: 585, radius: 52, unlocked: false, charge: 0, angle: 0, completed: false }
      : { active: false, x: 1110, y: 585, radius: 52, unlocked: false, charge: 0, angle: 0, completed: false };
    state.vents = nextId >= 3
      ? [
          { x: 675, y: 660, radius: 14, phase: 0.5 },
          { x: 1145, y: 676, radius: 13, phase: 1.9 }
        ]
      : [
          { x: 492, y: 545, radius: 14, phase: 0.4 },
          { x: 824, y: 582, radius: 12, phase: 2.1 }
        ];
    state.submarine.baseX = nextId >= 3 ? 802 : 642;
    state.submarine.baseY = nextId >= 3 ? 582 : nextId === 2 ? 342 : 318;
    state.submarine.x = state.submarine.baseX;
    state.submarine.y = state.submarine.baseY;
    state.submarine.scale = nextId >= 3 ? 1.05 : nextId === 2 ? 0.84 : 0.96;
    state.rig = fresh.rig;
    state.reflectors = fresh.reflectors;
    state.receiver = receivers[0];
    state.receivers = receivers;
    state.selectedId = 'rig';
    state.drag = null;
    state.autoAlignActive = false;
    state.prevHitIds = new Set();
    state.lightSparks = [];
    state.dashRings = [];
    state.dashTrails = [];
    state.battery = {
      cellA: initCellA,
      cellB: initCellB,
      maxTotal: startCap,
      dashCharges: 3,
      dashMaxCharges: 3,
      dashRegenTimer: 0,
      shieldGrace: 0,
      boosting: false,
      dashCooldown: 0,
      dashTimer: 0,
      rechargeDelay: 0,
      recharging: false,
      depleted: false
    };
    state.puzzle = makePuzzleState(nextId);
    state.survivalTime = 0;
    state.survivalFailed = false;
    state.survivalDrainRate = 0;
    state.sonarPulses.push({ x: state.rig.x, y: state.rig.y, r: 10, maxR: 600, alpha: 0.72 });
  }

  function resetSceneEntities(state) {
    loadLevel(state, state.levelId);
  }

  function alignReflectorsToSolution(state) {
    const r1 = state.reflectors[0];
    const r2 = state.reflectors[1];
    const r3 = state.reflectors[2];
    const r4 = state.reflectors[3];
    const r5 = state.reflectors[4];
    const r6 = state.reflectors[5];
    const rec1 = state.receivers[0];
    const rec2 = state.receivers[1];
    const rec3 = state.receivers[2];
    const rec4 = state.receivers[3];
    const emitter = G.getEmitterOrigin(state.rig);

    if (state.levelId === 6 && r4 && r5 && r6 && rec4) {
      r1.targetAngle = G.idealMirrorAngle(emitter, r1, r2);
      r2.targetAngle = G.idealMirrorAngle(r1, r2, r3);
      r3.targetAngle = G.idealMirrorAngle(r2, r3, rec1);
      r4.targetAngle = G.idealMirrorAngle(r2, r4, rec2);
      r5.targetAngle = G.idealMirrorAngle(r4, r5, rec3);
      r6.targetAngle = G.idealMirrorAngle(r5, r6, rec4);
      r1.angVel = r2.angVel = r3.angVel = r4.angVel = r5.angVel = r6.angVel = 0;
    } else if (state.levelId >= 5 && r4 && r5 && rec3) {
      r1.targetAngle = G.idealMirrorAngle(emitter, r1, r2);
      r2.targetAngle = G.idealMirrorAngle(r1, r2, r3);
      r3.targetAngle = G.idealMirrorAngle(r2, r3, rec1);
      r4.targetAngle = G.idealMirrorAngle(r2, r4, rec2);
      r5.targetAngle = G.idealMirrorAngle(r4, r5, rec3);
      r1.angVel = r2.angVel = r3.angVel = r4.angVel = r5.angVel = 0;
    } else {
      r1.targetAngle = G.idealMirrorAngle(emitter, r1, r2);
      r2.targetAngle = G.idealMirrorAngle(r1, r2, rec1);
      r1.angVel = 0;
      r2.angVel = 0;
      if (r3 && rec2) {
        r3.targetAngle = G.idealMirrorAngle(r2, r3, rec2);
        r3.angVel = 0;
      }
    }
    state.rig.angVel = 0;
    state.rig.targetAimAngle = Math.atan2(r1.y - (state.rig.y - 4), r1.x - state.rig.x);
    state.autoAlignActive = true;
  }

  N.LEVELS = LEVELS;
  N.ACHIEVEMENTS = ACHIEVEMENTS;
  N.createInitialState = createInitialState;
  N.loadLevel = loadLevel;
  N.resetSceneEntities = resetSceneEntities;
  N.alignReflectorsToSolution = alignReflectorsToSolution;
  N.saveMaxUnlockedLevel = saveMaxUnlockedLevel;
  N.saveAchievements = saveAchievements;
  N.saveBestGrades = saveBestGrades;
  N.saveBestScores = function (m) { saveScoreMap('nautilus_catoptric_scores_v1', m); };
  N.saveBestTimes = function (m) { saveScoreMap('nautilus_catoptric_times_v1', m); };
  N.saveBestSurvival = saveBestSurvival;
})(window);
