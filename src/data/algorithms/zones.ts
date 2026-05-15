import type { ZoneData, ZoneTheme } from '../../types';

export const ZONES: ZoneData[] = [
  { id: 'dock',           depth: 0,    name: 'The Dock',                creature: null,                       algos: [] },
  { id: 'shallows',       depth: 10,   name: 'The Shallows',            creature: 'Two Arguing Crabs',        algos: [1, 2, 21, 22, 23, 24, 25, 26] },
  { id: 'reef',           depth: 50,   name: 'The Reef',                creature: 'The Shell-Stacking Turtle', algos: [3, 4, 18, 19, 20] },
  { id: 'kelp',           depth: 200,  name: 'The Kelp Forest',         creature: 'Two Sorting Sharks',       algos: [5, 6, 27] },
  { id: 'openwater',      depth: 350,  name: 'The Open Water',          creature: 'A Searching Squid',        algos: [7, 8, 28, 29] },
  { id: 'twilight',       depth: 500,  name: 'The Twilight Zone',       creature: 'Octopus & Cuttlefish',     algos: [9, 10, 11, 32, 33, 34] },
  { id: 'bioluminescent', depth: 800,  name: 'The Bioluminescent Deep', creature: 'A Parade of Glowing Fish', algos: [12, 13, 14, 15, 36, 37, 38] },
  { id: 'trench',         depth: 2000, name: 'The Hadal Trench',        creature: 'Two Deep-Sea Whales',      algos: [16, 17, 30, 31, 35] },
  { id: 'seafloor',       depth: 3000, name: 'The Seafloor',            creature: 'All Creatures',            algos: [39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52] },
];

export const ZONE_THEMES: Record<string, ZoneTheme> = {
  dock:           { bg: 'linear-gradient(180deg, #ff9966 0%, #ff5e62 30%, #1a6b9a 70%, #0d3d5c 100%)', light: true },
  shallows:       { bg: 'linear-gradient(180deg, #87ceeb 0%, #48cae4 40%, #0096c7 80%, #00b4d8 100%)', light: true },
  reef:           { bg: 'linear-gradient(180deg, #0096c7 0%, #0077b6 40%, #023e8a 100%)', light: true },
  kelp:           { bg: 'linear-gradient(180deg, #1b4332 0%, #2d6a4f 30%, #1a3a2a 70%, #0f2417 100%)', light: false },
  openwater:      { bg: 'linear-gradient(180deg, #023e8a 0%, #03045e 60%, #020228 100%)', light: false },
  twilight:       { bg: 'linear-gradient(180deg, #03045e 0%, #1a0533 50%, #0a0a1a 100%)', light: false },
  bioluminescent: { bg: 'linear-gradient(180deg, #020014 0%, #050520 50%, #000008 100%)', light: false },
  trench:         { bg: 'linear-gradient(180deg, #000008 0%, #02000a 50%, #000000 100%)', light: false },
  seafloor:       { bg: 'linear-gradient(180deg, #000000 0%, #0a0505 50%, #120800 100%)', light: false },
};
