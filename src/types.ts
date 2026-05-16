/* ================================================================
   TYPES.TS — Shared TypeScript interfaces
================================================================ */

export interface Character {
  name: string;
  emoji: string;
  color: string;
  headY: number;
  img: string | null;
}

export interface QuizData {
  q: string;
  opts: string[];
  ans: number;
  fb: string[];
}

export interface SceneLine {
  c: string;
  t: string;
  side?: 'left' | 'right';
  demo?: string;
  sceneImg?: { src: string; sound?: string; large?: boolean };
  bgAnim?: string;
  q?: QuizData;
  badge?: string;
  mood?: string;
  next?: string;
}

export interface ZoneMeta {
  id: string;
  bg: string;
  depth: number;
  name: string;
  next: string | null;
  nextLabel: string;
}

export interface ZoneData {
  id: string;
  depth: number;
  name: string;
  creature: string | null;
  algos: number[];
}

export interface Complexity {
  time: string;
  space: string;
  note?: string;
}

export interface Algorithm {
  id: number;
  name: string;
  zone: string;
  emoji: string;
  tagline: string;
  difficulty: number;
  category: string;
  what: string[];
  story: string;
  complexity: Complexity;
  demo: string | null;
  demoLabel?: string;
}

export interface ZoneTheme {
  bg: string;
  light: boolean;
}

export interface TutorialStep {
  icon: string;
  caption: string;
  visual: string;
}

export interface LevelNode {
  id: string;
  x: number;
  y: number;
  name: string;
  depth: string;
  emoji: string;
  color: string;
}

export interface PathWaypoint {
  x: number;
  y: number;
}

export interface LevelPath {
  from: string;
  to: string;
  wpts: PathWaypoint[];
}

export interface DemosAPI {
  runGCD(consecutive: boolean): void;
  updateHanoiN(n: string | number): void;
  resetHanoi(): void;
  solveHanoi(): void;
  runMaxElem(vals: number[]): void;
  resetMaxElem(vals: number[]): void;
  runFactorial(): void;
  _sortTimer: ReturnType<typeof setTimeout> | null;
  runSort(type: string, origVals: number[], maxV: number): void;
  resetSort(type: string, vals: number[], maxV: number): void;
  runSearch(type: string, vals: number[]): void;
  resetSearch(type: string, len: number): void;
  runStringMatch(): void;
  drawGraph(type: string): void;
  runGraph(type: string): void;
  drawTopoGraph(): void;
  runTopo(): void;
  runInterpolation(vals: number[]): void;
  runHeapSort(vals: number[]): void;
  resetHeapSort(vals: number[]): void;
  initMSTGraph(type: string): void;
  runMST(type: string): void;
  initDijkstra(): void;
  runDijkstra(): void;
  runHuffman(text: string): void;
  resetNQueens(): void;
  runNQueens(n: number): void;
  resetBnB(): void;
  runBnB(): void;
}

declare global {
  interface Window {
    Demos: DemosAPI;
  }
}
