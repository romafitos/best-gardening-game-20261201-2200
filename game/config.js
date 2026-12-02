// settings.js — every tuning number for LASTLIGHT GARDEN r2 lives here.
// One job: constants. Nothing here reads input, draws, or changes state.
// r2: 12 HERO beds (4 wide x 3 tall), each big enough that four growth
// stages read from across the room — the fix for r1's unreadable 12x8 grid.
export const SETTINGS = {
  canvasW: 1280,
  canvasH: 720,
  cols: 4,
  rows: 3,
  bedW: 260,
  bedH: 128,
  bedGapX: 14,
  bedGapY: 12,
  gardenX: 40,
  gardenY: 128,
  topBarH: 118,
  bottomBarY: 568,
  seasonDays: 14,
  frostStartDay: 12,
  dayLengthSec: 75,
  tankMax: 10,
  waterPerBed: 1,
  festivalTarget: 12,
  festivalGoldTarget: 3,
  rainDay: 7,
  fogFromDay: 10,
  playerSpeed: 280,
  actReach: 170,
  prices: { pumpkinSeed: 15, tomatoSeed: 10, carrotSeed: 6, marigoldSeed: 8, compost: 12, sprinkler: 120 },
  sell: { pumpkin: 20, tomato: 14, carrot: 8, goldMult: 3 },
  seasons: [
    { name: 'SPRING', from: 1, to: 4, color: '#66bb6a', dark: '#2e7d32' },
    { name: 'SUMMER', from: 5, to: 8, color: '#ffee58', dark: '#f9a825' },
    { name: 'AUTUMN', from: 9, to: 11, color: '#ff8f00', dark: '#e65100' },
    { name: 'FROST', from: 12, to: 14, color: '#b3e5fc', dark: '#1565c0' },
  ],
  // Palette: bright cheerful flat-vector garden, high contrast, warm soil.
  palette: {
    skyTop: '#ffc46b', skyBot: '#ff9a3d', grass: '#79a843', grassDark: '#5d8a33',
    soil: '#8a5a35', soilWet: '#5f3a1e', soilDry: '#a06a3e', bedEdge: '#4e2f18',
    wood: '#6b4423', woodDark: '#3e2410', paper: '#f7ead0', paperDark: '#e8d5ae',
    frost: '#dfefff', frostDeep: '#9fc8ff', leaf: '#43a047', leafLight: '#8bc34a',
    gold: '#ffd166', goldDark: '#e8a100', textDark: '#2e1d0e', textLight: '#fff8e7',
    pest: '#7b1fa2', waterBlue: '#29b6f6', danger: '#ff5252', ice: '#e3f2fd',
  },
};
