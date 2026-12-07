(() => {
  "use strict";

  const CANVAS_W = 960;
  const CANVAS_H = 560;
  const WALL_THICKNESS = 24;

  function perimeterWalls() {
    return [
      { x: 0, y: 0, w: CANVAS_W, h: WALL_THICKNESS },
      { x: 0, y: CANVAS_H - WALL_THICKNESS, w: CANVAS_W, h: WALL_THICKNESS },
      { x: 0, y: 0, w: WALL_THICKNESS, h: CANVAS_H },
      { x: CANVAS_W - WALL_THICKNESS, y: 0, w: WALL_THICKNESS, h: CANVAS_H }
    ];
  }

  window.MUSEUM_CONSTANTS = {
    CANVAS_W,
    CANVAS_H,
    WALL_THICKNESS,
    perimeterWalls
  };

  window.MUSEUM_LEVELS = [
    {
      id: 1,
      name: "Gallery Wing — Training",
      subtitle: "Learn to recover stolen artifacts and escape without time pressure.",
      parTime: 22,
      timeLimit: null,
      playerStart: { x: 78, y: 280 },
      exit: { x: 888, y: 240, w: 48, h: 80 },
      walls: [
        ...perimeterWalls(),
        { x: 185, y: 24, w: 26, h: 170 },
        { x: 185, y: 366, w: 26, h: 170 },
        { x: 350, y: 138, w: 260, h: 26 },
        { x: 350, y: 396, w: 260, h: 26 },
        { x: 467, y: 230, w: 26, h: 100 },
        { x: 745, y: 24, w: 26, h: 162 },
        { x: 745, y: 374, w: 26, h: 162 }
      ],
      artifacts: [
        { x: 102, y: 92, type: "vase", name: "Ming Vase", value: 250 },
        { x: 102, y: 468, type: "scroll", name: "Ancient Scroll", value: 250 },
        { x: 480, y: 82, type: "crown", name: "Golden Crown", value: 300 },
        { x: 480, y: 478, type: "idol", name: "Jade Idol", value: 300 }
      ],
      blockers: [],
      keycards: [],
      gates: [],
      lasers: [],
      cameras: [],
      switches: [],
      gems: []
    },
    {
      id: 2,
      name: "Grand Vault — Patrols",
      subtitle: "Evade moving blockers and escape before security returns!",
      parTime: 30,
      timeLimit: 45,
      playerStart: { x: 72, y: 478 },
      exit: { x: 888, y: 48, w: 48, h: 78 },
      walls: [
        ...perimeterWalls(),
        { x: 198, y: 122, w: 26, h: 296 },
        { x: 348, y: 24, w: 26, h: 198 },
        { x: 348, y: 338, w: 26, h: 198 },
        { x: 520, y: 150, w: 180, h: 26 },
        { x: 520, y: 384, w: 180, h: 26 },
        { x: 750, y: 132, w: 26, h: 286 }
      ],
      artifacts: [
        { x: 108, y: 88, type: "vase", name: "Imperial Vase", value: 300 },
        { x: 282, y: 280, type: "scroll", name: "Cipher Scroll", value: 300 },
        { x: 445, y: 82, type: "mask", name: "Pharaoh Mask", value: 350 },
        { x: 610, y: 280, type: "crown", name: "Sovereign Crown", value: 400 },
        { x: 445, y: 478, type: "chalice", name: "Gilded Chalice", value: 350 },
        { x: 854, y: 478, type: "idol", name: "Emerald Idol", value: 400 }
      ],
      blockers: [
        {
          kind: "guard",
          label: "West Patrol",
          speed: 120,
          radius: 15,
          waypoints: [
            { x: 58, y: 215 },
            { x: 164, y: 215 }
          ]
        },
        {
          kind: "guard",
          label: "Central Guard",
          speed: 135,
          radius: 15,
          waypoints: [
            { x: 445, y: 145 },
            { x: 445, y: 415 }
          ]
        },
        {
          kind: "drone",
          label: "Vault Laser Drone",
          speed: 145,
          radius: 14,
          waypoints: [
            { x: 530, y: 226 },
            { x: 690, y: 226 },
            { x: 690, y: 334 },
            { x: 530, y: 334 }
          ]
        },
        {
          kind: "drone",
          label: "Upper Corridor Scanner",
          speed: 150,
          radius: 14,
          waypoints: [
            { x: 515, y: 86 },
            { x: 695, y: 86 }
          ]
        },
        {
          kind: "guard",
          label: "East Vault Guard",
          speed: 130,
          radius: 15,
          waypoints: [
            { x: 804, y: 225 },
            { x: 904, y: 225 }
          ]
        }
      ],
      keycards: [],
      gates: [],
      lasers: [],
      cameras: [],
      switches: [],
      gems: [{ x: 108, y: 280, value: 450, label: "Bonus Amethyst" }]
    },
    {
      id: 3,
      name: "Hall of Lasers",
      subtitle: "Cross cycling laser tripwires or hack the grid override console!",
      parTime: 34,
      timeLimit: 55,
      playerStart: { x: 76, y: 84 },
      exit: { x: 888, y: 440, w: 48, h: 78 },
      walls: [
        ...perimeterWalls(),
        { x: 210, y: 24, w: 26, h: 200 },
        { x: 210, y: 340, w: 26, h: 196 },
        { x: 430, y: 120, w: 26, h: 320 },
        { x: 670, y: 24, w: 26, h: 200 },
        { x: 670, y: 340, w: 26, h: 196 }
      ],
      artifacts: [
        { x: 112, y: 468, type: "vase", name: "Porcelain Urn", value: 350 },
        { x: 332, y: 82, type: "scroll", name: "Obsidian Codex", value: 350 },
        { x: 332, y: 478, type: "chalice", name: "Sun Chalice", value: 400 },
        { x: 562, y: 82, type: "mask", name: "Gold Mask", value: 450 },
        { x: 816, y: 88, type: "crown", name: "Imperial Crown", value: 500 }
      ],
      blockers: [
        {
          kind: "guard",
          label: "West Laser Guard",
          speed: 120,
          radius: 15,
          waypoints: [
            { x: 112, y: 215 },
            { x: 112, y: 365 }
          ]
        },
        {
          kind: "drone",
          label: "East Hall Drone",
          speed: 145,
          radius: 14,
          waypoints: [
            { x: 562, y: 170 },
            { x: 562, y: 430 }
          ]
        }
      ],
      keycards: [],
      gates: [],
      lasers: [
        { x1: 236, y1: 165, x2: 430, y2: 165, period: 3.2, activeDuration: 1.4, phaseOffset: 0, group: "gridA" },
        { x1: 236, y1: 395, x2: 430, y2: 395, period: 3.2, activeDuration: 1.4, phaseOffset: 1.6, group: "gridA" },
        { x1: 456, y1: 280, x2: 670, y2: 280, period: 3.0, activeDuration: 1.35, phaseOffset: 0.7, group: "gridA" },
        { x1: 696, y1: 185, x2: 936, y2: 185, period: 3.2, activeDuration: 1.45, phaseOffset: 0.2, group: "gridA" }
      ],
      cameras: [],
      switches: [
        { x: 332, y: 280, duration: 7.5, group: "gridA", label: "Laser Override" }
      ],
      gems: [{ x: 562, y: 478, value: 550, label: "Sapphire Gem" }]
    }
  ];
})();
