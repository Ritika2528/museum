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
    },
    {
      id: 4,
      name: "Surveillance Atrium",
      subtitle: "Collect keycards, hide behind pillars from CCTV cameras, and unlock the vault!",
      parTime: 42,
      timeLimit: 65,
      playerStart: { x: 76, y: 280 },
      exit: { x: 888, y: 240, w: 48, h: 80 },
      walls: [
        ...perimeterWalls(),
        { x: 200, y: 24, w: 26, h: 176 },
        { x: 200, y: 360, w: 26, h: 176 },
        { x: 370, y: 24, w: 26, h: 96 },
        { x: 370, y: 120, w: 220, h: 26 },
        { x: 370, y: 414, w: 220, h: 26 },
        { x: 467, y: 215, w: 26, h: 130 },
        { x: 720, y: 24, w: 26, h: 176 },
        { x: 720, y: 360, w: 26, h: 176 }
      ],
      artifacts: [
        { x: 108, y: 84, type: "vase", name: "Cobalt Vase", value: 350 },
        { x: 108, y: 476, type: "scroll", name: "Atrium Scroll", value: 350 },
        { x: 445, y: 74, type: "mask", name: "Solar Mask", value: 450 },
        { x: 545, y: 280, type: "chalice", name: "Silver Chalice", value: 400 },
        { x: 845, y: 84, type: "crown", name: "Sapphire Crown", value: 500 },
        { x: 845, y: 476, type: "idol", name: "Jade Dragon", value: 500 }
      ],
      blockers: [
        {
          kind: "guard",
          label: "Atrium Guard",
          speed: 125,
          radius: 15,
          waypoints: [
            { x: 295, y: 115 },
            { x: 295, y: 445 }
          ]
        },
        {
          kind: "drone",
          label: "East Vault Drone",
          speed: 135,
          radius: 14,
          waypoints: [
            { x: 815, y: 120 },
            { x: 815, y: 440 }
          ]
        }
      ],
      keycards: [
        { x: 480, y: 486, color: "amber", label: "Amber Keycard" },
        { x: 525, y: 74, color: "cyan", label: "Cyan Keycard" }
      ],
      gates: [
        { x: 564, y: 24, w: 26, h: 96, color: "amber" },
        { x: 720, y: 200, w: 26, h: 160, color: "cyan" }
      ],
      lasers: [],
      cameras: [
        { x: 230, y: 194, baseAngle: 0.42, sweepAngle: 0.58, sweepSpeed: 1.25, phaseOffset: 0, range: 195, fov: 0.5, group: "camGrid" },
        { x: 716, y: 366, baseAngle: -2.65, sweepAngle: 0.58, sweepSpeed: 1.3, phaseOffset: 1.2, range: 195, fov: 0.5, group: "camGrid" },
        { x: 930, y: 78, baseAngle: 2.3, sweepAngle: 0.52, sweepSpeed: 1.35, phaseOffset: 0.6, range: 205, fov: 0.48, group: "camGrid" }
      ],
      switches: [
        { x: 300, y: 280, duration: 7.0, group: "camGrid", label: "CCTV Override" }
      ],
      gems: [{ x: 396, y: 486, value: 600, label: "Emerald Relic" }]
    },
    {
      id: 5,
      name: "Master Heist Finale",
      subtitle: "Outsmart guards, lasers, CCTV, and dual keycard vaults in the ultimate escape!",
      parTime: 48,
      timeLimit: 75,
      playerStart: { x: 74, y: 478 },
      exit: { x: 888, y: 46, w: 48, h: 78 },
      walls: [
        ...perimeterWalls(),
        { x: 185, y: 120, w: 26, h: 416 },
        { x: 345, y: 24, w: 26, h: 220 },
        { x: 345, y: 340, w: 26, h: 196 },
        { x: 525, y: 120, w: 210, h: 26 },
        { x: 525, y: 414, w: 210, h: 26 },
        { x: 525, y: 215, w: 26, h: 130 },
        { x: 735, y: 120, w: 26, h: 320 },
        { x: 761, y: 145, w: 175, h: 26 }
      ],
      artifacts: [
        { x: 102, y: 196, type: "vase", name: "Dynasty Vase", value: 400 },
        { x: 268, y: 478, type: "scroll", name: "Vault Blueprint", value: 400 },
        { x: 445, y: 82, type: "mask", name: "Golden Pharaoh", value: 450 },
        { x: 640, y: 280, type: "crown", name: "Monarch Crown", value: 550 },
        { x: 640, y: 482, type: "chalice", name: "Ruby Chalice", value: 450 },
        { x: 852, y: 235, type: "idol", name: "Diamond Idol", value: 500 },
        { x: 816, y: 84, type: "crown", name: "Star Diadem", value: 550 }
      ],
      blockers: [
        {
          kind: "guard",
          label: "West Corridor Guard",
          speed: 125,
          radius: 15,
          waypoints: [
            { x: 102, y: 130 },
            { x: 102, y: 380 }
          ]
        },
        {
          kind: "guard",
          label: "Sanctum Guard",
          speed: 135,
          radius: 15,
          waypoints: [
            { x: 445, y: 145 },
            { x: 445, y: 450 }
          ]
        },
        {
          kind: "drone",
          label: "Core Laser Drone",
          speed: 145,
          radius: 14,
          waypoints: [
            { x: 580, y: 205 },
            { x: 700, y: 205 },
            { x: 700, y: 355 },
            { x: 580, y: 355 }
          ]
        },
        {
          kind: "guard",
          label: "East Vault Captain",
          speed: 130,
          radius: 15,
          waypoints: [
            { x: 800, y: 345 },
            { x: 902, y: 345 }
          ]
        }
      ],
      keycards: [
        { x: 268, y: 82, color: "cyan", label: "Cyan Keycard" },
        { x: 852, y: 482, color: "magenta", label: "Magenta Keycard" }
      ],
      gates: [
        { x: 735, y: 440, w: 26, h: 96, color: "cyan" },
        { x: 735, y: 24, w: 26, h: 96, color: "magenta" }
      ],
      lasers: [
        { x1: 211, y1: 290, x2: 345, y2: 290, period: 3.1, activeDuration: 1.35, phaseOffset: 0, group: "finale" },
        { x1: 371, y1: 185, x2: 525, y2: 185, period: 3.1, activeDuration: 1.35, phaseOffset: 1.5, group: "finale" },
        { x1: 540, y1: 24, x2: 540, y2: 120, period: 3.0, activeDuration: 1.3, phaseOffset: 0.7, group: "finale" }
      ],
      cameras: [
        { x: 520, y: 444, baseAngle: 0.35, sweepAngle: 0.55, sweepSpeed: 1.3, phaseOffset: 0, range: 170, fov: 0.48, group: "finale" },
        { x: 764, y: 174, baseAngle: 0.95, sweepAngle: 0.55, sweepSpeed: 1.35, phaseOffset: 1.0, range: 180, fov: 0.48, group: "finale" }
      ],
      switches: [
        { x: 268, y: 220, duration: 8.0, group: "finale", label: "Master Override" }
      ],
      gems: [
        { x: 102, y: 76, value: 650, label: "Royal Diamond" },
        { x: 640, y: 74, value: 650, label: "Star Sapphire" }
      ]
    }
  ];
})();
