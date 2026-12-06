/**
 * Five progressively challenging handcrafted levels for Mycelium Polariscope.
 * Logical coordinate space: 1200 x 720.
 */

export const WORLD_WIDTH = 1200;
export const WORLD_HEIGHT = 720;

export const LEVELS = [
  {
    id: 1,
    name: "First Awakening",
    subtitle: "Tutorial — Cross-Filters & Angled Bumpers",
    cardDesc: "Rotate a cross-filter, bounce light off an angled bumper wall, and reveal bridge stress lines.",
    instruction: "Click Filter #1 (or press Q/E) to aim the beam Right (0°) into the angled bumper wall.",
    winMessage: "You illuminated the transparent bridge's photoelastic stress lines and crossed safely!",
    spawn: { x: 160, y: 460 },
    portal: { x: 1030, y: 360, radius: 28 },
    platforms: [
      { x: 60, y: 160, w: 360, h: 420 },
      { x: 680, y: 160, w: 460, h: 420 }
    ],
    bridges: [
      { id: "b1", x: 420, y: 315, w: 260, h: 90, label: "Hyphae Span I" }
    ],
    pillars: [
      { x: 345, y: 265, w: 58, h: 115 }
    ],
    emitters: [
      { x: 120, y: 220, angleDeg: 0, color: "#4af2d0" }
    ],
    filters: [
      { id: "f1", x: 270, y: 220, radius: 26, angleDeg: 135, isSplitter: false, beamColor: "#4af2d0", label: "Filter #1" }
    ],
    bumpers: [
      { cx: 550, cy: 220, length: 96, angleDeg: 45 }
    ],
    hazards: [
      { id: "h1", x: 845, y: 245, mode: "dormant", radius: 24, beamRadius: 26, label: "Dormant Spore" }
    ]
  },

  {
    id: 2,
    name: "Split-Lane Resonance",
    subtitle: "Dual Paths, Rebounds & Cycling Spores",
    cardDesc: "Align two separate light paths with indirect rebounds and time your crossing past cycling spores.",
    winMessage: "Both bridge targets resonated in harmony! Ready for moving fungal hazards.",
    instruction: "Activate BOTH transparent bridges via angled bumper rebounds. Watch the cycling spore timers!",
    spawn: { x: 140, y: 340 },
    portal: { x: 1030, y: 380, radius: 28 },
    platforms: [
      { x: 50, y: 110, w: 310, h: 510 },
      { x: 510, y: 110, w: 220, h: 510 },
      { x: 880, y: 110, w: 270, h: 510 }
    ],
    bridges: [
      { id: "b1", x: 360, y: 195, w: 150, h: 80, label: "Upper Span" },
      { id: "b2", x: 730, y: 340, w: 150, h: 80, label: "Lower Span" }
    ],
    pillars: [
      { x: 295, y: 180, w: 48, h: 100 },
      { x: 645, y: 365, w: 50, h: 85 }
    ],
    emitters: [
      { x: 105, y: 145, angleDeg: 0, color: "#4af2d0" },
      { x: 105, y: 480, angleDeg: 0, color: "#ffbe55" }
    ],
    filters: [
      { id: "f1", x: 230, y: 145, radius: 24, angleDeg: 90, isSplitter: false, beamColor: "#4af2d0", label: "Filter #1" },
      { id: "f2", x: 220, y: 480, radius: 24, angleDeg: -135, isSplitter: false, beamColor: "#ffbe55", label: "Filter #2" },
      { id: "f3", x: 560, y: 480, radius: 24, angleDeg: 135, isSplitter: false, beamColor: "#ffbe55", label: "Filter #3" }
    ],
    bumpers: [
      { cx: 435, cy: 145, length: 90, angleDeg: 45 },
      { cx: 390, cy: 650, length: 115, angleDeg: 0 },
      { cx: 805, cy: 480, length: 90, angleDeg: -45 }
    ],
    hazards: [
      { id: "h1", x: 435, y: 168, mode: "cycling", radius: 18, beamRadius: 20, period: 5.2, activeRatio: 0.34, phaseOffset: 0.0 },
      { id: "h2", x: 805, y: 446, mode: "cycling", radius: 18, beamRadius: 20, period: 5.2, activeRatio: 0.34, phaseOffset: 2.6 },
      { id: "h3", x: 620, y: 290, mode: "cycling", radius: 24, beamRadius: 24, period: 4.8, activeRatio: 0.38, phaseOffset: 1.2 }
    ]
  },

  {
    id: 3,
    name: "Patrolling Mycelia",
    subtitle: "Split-Filters, Multi-Bumpers & Moving Spores",
    cardDesc: "Route a split cross-filter through five angled bumper walls while dodging patrolling spores.",
    winMessage: "You mastered split-polarization rebounds and outpaced the patrolling mycelia!",
    instruction: "Align all 4 filters (including Split Filter #2) and time your dash past patrolling spore hazards.",
    spawn: { x: 130, y: 350 },
    portal: { x: 1045, y: 360, radius: 28 },
    platforms: [
      { x: 50, y: 130, w: 270, h: 470 },
      { x: 320, y: 500, w: 140, h: 75 },
      { x: 460, y: 110, w: 260, h: 220 },
      { x: 460, y: 395, w: 260, h: 215 },
      { x: 860, y: 130, w: 290, h: 470 }
    ],
    bridges: [
      { id: "b1", x: 320, y: 200, w: 140, h: 80, label: "North-West Span" },
      { id: "b2", x: 720, y: 200, w: 140, h: 80, label: "North-East Span" }
    ],
    pillars: [
      { x: 255, y: 215, w: 46, h: 75 },
      { x: 870, y: 165, w: 34, h: 33 }
    ],
    emitters: [
      { x: 95, y: 175, angleDeg: 0, color: "#4af2d0" }
    ],
    filters: [
      { id: "f1", x: 200, y: 175, radius: 24, angleDeg: 45, isSplitter: false, beamColor: "#4af2d0", label: "Filter #1" },
      { id: "f2", x: 520, y: 445, radius: 26, angleDeg: 180, isSplitter: true, beamColor: "#4af2d0", splitColor: "#b67eff", label: "Split Filter #2" },
      { id: "f3", x: 660, y: 445, radius: 24, angleDeg: -90, isSplitter: false, beamColor: "#b67eff", label: "Filter #3" },
      { id: "f4", x: 935, y: 145, radius: 24, angleDeg: 90, isSplitter: false, beamColor: "#b67eff", label: "Filter #4" }
    ],
    bumpers: [
      { cx: 200, cy: 445, length: 90, angleDeg: 45 },
      { cx: 520, cy: 135, length: 90, angleDeg: 45 },
      { cx: 390, cy: 135, length: 90, angleDeg: -45 },
      { cx: 935, cy: 445, length: 90, angleDeg: -45 },
      { cx: 790, cy: 145, length: 90, angleDeg: -45 }
    ],
    hazards: [
      { id: "h1", mode: "moving", x1: 390, y1: 365, x2: 390, y2: 500, speed: 66, radius: 19, beamRadius: 21, phaseOffset: 0 },
      { id: "h2", mode: "moving", x1: 545, y1: 240, x2: 685, y2: 240, speed: 74, radius: 21, beamRadius: 21, phaseOffset: 0.5 },
      { id: "h3", mode: "moving", x1: 855, y1: 95, x2: 855, y2: 185, speed: 56, radius: 18, beamRadius: 20, phaseOffset: 1.1 }
    ]
  },

  {
    id: 4,
    name: "Photoelastic Labyrinth",
    subtitle: "Multi-Path Routing, Timed Cycles & Triple Bridges",
    cardDesc: "Thread light across four cavern islands to unlock three transparent bridges amid timed spore cycles.",
    winMessage: "Three crystalline bridges lit in unison across the subterranean labyrinth!",
    instruction: "Illuminate ALL 3 bridges using Split Filter #1's dual branches, then weave through timed spore cycles.",
    spawn: { x: 160, y: 210 },
    portal: { x: 1040, y: 360, radius: 28 },
    platforms: [
      { x: 50, y: 90, w: 250, h: 260 },
      { x: 50, y: 440, w: 310, h: 220 },
      { x: 460, y: 200, w: 280, h: 340 },
      { x: 880, y: 120, w: 270, h: 480 }
    ],
    bridges: [
      { id: "b1", x: 140, y: 350, w: 80, h: 90, label: "West Drop Span" },
      { id: "b2", x: 360, y: 460, w: 100, h: 70, label: "South Basin Span" },
      { id: "b3", x: 740, y: 320, w: 140, h: 80, label: "East Portal Span" }
    ],
    pillars: [
      { x: 140, y: 305, w: 42, h: 35 },
      { x: 645, y: 295, w: 50, h: 45 }
    ],
    emitters: [
      { x: 95, y: 130, angleDeg: 0, color: "#4af2d0" }
    ],
    filters: [
      { id: "f1", x: 245, y: 130, radius: 25, angleDeg: 180, isSplitter: true, beamColor: "#4af2d0", splitColor: "#ffbe55", label: "Split Filter #1" },
      { id: "f2", x: 105, y: 290, radius: 24, angleDeg: 180, isSplitter: false, beamColor: "#ffbe55", label: "Filter #2" },
      { id: "f3", x: 500, y: 395, radius: 24, angleDeg: -90, isSplitter: false, beamColor: "#ffbe55", label: "Filter #3" },
      { id: "f4", x: 620, y: 260, radius: 24, angleDeg: -90, isSplitter: false, beamColor: "#4af2d0", label: "Filter #4" }
    ],
    bumpers: [
      { cx: 245, cy: 290, length: 85, angleDeg: -45 },
      { cx: 105, cy: 395, length: 85, angleDeg: 45 },
      { cx: 500, cy: 495, length: 85, angleDeg: -45 },
      { cx: 620, cy: 130, length: 90, angleDeg: 45 },
      { cx: 810, cy: 260, length: 90, angleDeg: 45 }
    ],
    hazards: [
      { id: "h1", x: 430, y: 130, mode: "cycling", radius: 20, beamRadius: 22, period: 4.5, activeRatio: 0.35, phaseOffset: 0.0 },
      { id: "h2", x: 255, y: 500, mode: "cycling", radius: 23, beamRadius: 23, period: 4.2, activeRatio: 0.38, phaseOffset: 1.4 },
      { id: "h3", x: 620, y: 365, mode: "cycling", radius: 23, beamRadius: 23, period: 4.2, activeRatio: 0.38, phaseOffset: 2.8 },
      { id: "h4", x: 810, y: 292, mode: "cycling", radius: 18, beamRadius: 20, period: 4.8, activeRatio: 0.34, phaseOffset: 2.0 }
    ]
  },

  {
    id: 5,
    name: "Heart of the Polariscope",
    subtitle: "Final Challenge — Full Optical Synthesis",
    cardDesc: "Combine split-filters, six angled bumpers, three bridges, cycling spores, and moving hazards.",
    winMessage: "Victory! You restored full bioluminescent resonance to the Heart of the Polariscope!",
    instruction: "Master all 5 filters and 6 angled bumpers while timing moving and cycling spore hazards!",
    spawn: { x: 110, y: 360 },
    portal: { x: 1080, y: 360, radius: 28 },
    platforms: [
      { x: 40, y: 120, w: 210, h: 480 },
      { x: 380, y: 100, w: 200, h: 200 },
      { x: 380, y: 420, w: 200, h: 200 },
      { x: 710, y: 120, w: 160, h: 400 },
      { x: 990, y: 140, w: 170, h: 440 }
    ],
    bridges: [
      { id: "b1", x: 250, y: 170, w: 130, h: 80, label: "Alpha Hyphae" },
      { id: "b2", x: 580, y: 240, w: 130, h: 80, label: "Beta Prism" },
      { id: "b3", x: 870, y: 410, w: 120, h: 80, label: "Omega Span" }
    ],
    pillars: [
      { x: 395, y: 148, w: 42, h: 42 },
      { x: 815, y: 345, w: 42, h: 45 }
    ],
    emitters: [
      { x: 90, y: 520, angleDeg: 0, color: "#4af2d0" }
    ],
    filters: [
      { id: "f1", x: 190, y: 520, radius: 24, angleDeg: 135, isSplitter: true, beamColor: "#4af2d0", splitColor: "#b67eff", label: "Split Filter #1" },
      { id: "f2", x: 450, y: 520, radius: 24, angleDeg: 0, isSplitter: false, beamColor: "#b67eff", label: "Filter #2" },
      { id: "f3", x: 770, y: 160, radius: 24, angleDeg: 0, isSplitter: true, beamColor: "#b67eff", splitColor: "#ffbe55", label: "Split Filter #3" },
      { id: "f4", x: 770, y: 360, radius: 23, angleDeg: 135, isSplitter: false, beamColor: "#b67eff", label: "Filter #4" },
      { id: "f5", x: 480, y: 120, radius: 23, angleDeg: -90, isSplitter: false, beamColor: "#4af2d0", label: "Filter #5" }
    ],
    bumpers: [
      { cx: 190, cy: 120, length: 85, angleDeg: -45 },
      { cx: 480, cy: 210, length: 85, angleDeg: -45 },
      { cx: 450, cy: 360, length: 85, angleDeg: -45 },
      { cx: 645, cy: 160, length: 85, angleDeg: -45 },
      { cx: 770, cy: 70, length: 85, angleDeg: -45 },
      { cx: 930, cy: 70, length: 85, angleDeg: 45 }
    ],
    hazards: [
      { id: "h1", mode: "moving", x1: 315, y1: 455, x2: 315, y2: 585, speed: 68, radius: 19, beamRadius: 21, phaseOffset: 0 },
      { id: "h2", mode: "moving", x1: 415, y1: 264, x2: 545, y2: 264, speed: 72, radius: 18, beamRadius: 19, phaseOffset: 0.7 },
      { id: "h3", mode: "cycling", x: 645, y: 210, radius: 18, beamRadius: 20, period: 4.6, activeRatio: 0.34, phaseOffset: 0.0 },
      { id: "h4", mode: "cycling", x: 770, y: 270, radius: 21, beamRadius: 21, period: 4.4, activeRatio: 0.35, phaseOffset: 1.5 },
      { id: "h5", mode: "cycling", x: 930, y: 310, radius: 19, beamRadius: 21, period: 4.6, activeRatio: 0.34, phaseOffset: 2.3 }
    ]
  }
];
