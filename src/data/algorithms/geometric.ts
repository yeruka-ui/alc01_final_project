import type { Algorithm } from '../../types';

export const GEOMETRIC_ALGORITHMS: Record<number, Algorithm> = {

  20: {
    id: 20,
    name: 'Tower of Hanoi',
    zone: 'reef',
    emoji: '🏛️',
    tagline: "Lolo Pagong's 25-Billion-Year Warning",
    difficulty: 2,
    category: 'Geometric & Puzzle Algorithms',
    what: [
      'Moves n disks from one peg to another using a third peg as a temporary holder.',
      'Rules: only one disk at a time, never place a larger disk on a smaller one.',
      'Strategy: move top n−1 to auxiliary → move largest to destination → move n−1 back on top.',
      'Each extra disk <strong>doubles</strong> the total moves, plus one.',
      'Recurrence: <code>M(n) = 2M(n−1) + 1</code>, which solves to <code>2ⁿ − 1</code>.',
      'For 64 disks: <strong>18.4 quintillion moves</strong>. At one move per 12 hours — over 25 billion years.',
    ],
    story: `<strong>Lolo Pagong</strong>, a 200-year-old sea turtle, has spent his life stacking three ancient coral slabs on a reef pillar. A storm is coming. The slabs must be moved to a safer pillar — heavier never on lighter, one at a time, using a third empty pillar as a temporary resting spot.

Lolo Pagong works through the algorithm without hesitation. <strong>7 moves</strong>, clean and perfect, done before the first wave arrives.

Then the chief engineer quietly asks: <em>"Lolo, what if there had been 10 slabs?"</em>

The intern pulls out the formula. The number is 1,023. Someone says "okay that's fine." Then the chief engineer asks about <em>64</em>.

Nobody speaks for a very long time. Someone makes coffee.`,
    complexity: { time: 'Θ(2ⁿ)', space: 'O(n) stack', note: '64 disks = 18.4 quintillion moves = 25 billion years.' },
    demo: 'hanoi',
    demoLabel: 'Simulate Tower of Hanoi',
  },

  36: {
    id: 36,
    name: 'Closest-Pair Problem',
    zone: 'bioluminescent',
    emoji: '📍',
    tagline: 'Which Two Buoys Are Nearest Each Other?',
    difficulty: 2,
    category: 'Geometric & Puzzle Algorithms',
    what: [
      'Finds the two <strong>closest points</strong> in a set of n points in 2D space.',
      '<strong>Brute force</strong>: compute all n(n−1)/2 pairwise distances. Return the minimum. O(n²).',
      '<strong>Divide-and-conquer</strong>: split points by x-coordinate, solve each half recursively, then check pairs near the dividing line. O(n log n).',
      'The critical insight for D&C: only pairs within distance <code>d</code> (current best) of the dividing line need checking — and there are at most a constant number of them per point.',
      'In practice, the brute-force version is fine up to ~1,000 points.',
    ],
    story: `Among 50 research buoys deployed across a monitoring grid in the Philippine Sea, the crew needs to know which two are closest to each other — to check if there's an overlap in their sensing ranges.

Brute force: compute all 1,225 pairwise distances. For 50 buoys this takes seconds.

For 10,000 buoys, that's nearly 50 million distance calculations. The divide-and-conquer approach finishes in O(n log n) — splitting the grid in half, solving each side, and checking only the pairs near the dividing line. The navigator uses the efficient version and moves on.`,
    complexity: { time: 'O(n²) brute, O(n log n) D&C', space: 'O(n)', note: 'The D&C strip-checking step is the key insight.' },
    demo: null,
  },

  37: {
    id: 37,
    name: 'Convex-Hull Problem',
    zone: 'bioluminescent',
    emoji: '🔺',
    tagline: 'Draw the Smallest Fence Around All the Points',
    difficulty: 3,
    category: 'Geometric & Puzzle Algorithms',
    what: [
      'Constructs the <strong>smallest convex polygon</strong> that contains all n given points.',
      '<strong>Brute force</strong>: for every pair of points (i, j), check if all other n−2 points are on the same side of the line through i and j. If yes, edge (i,j) is on the hull. O(n³).',
      '<strong>QuickHull</strong>: find the leftmost and rightmost points, then recursively find the point farthest from the current edge and add it to the hull. O(n log n) average, O(n²) worst.',
      'Applications: geographic boundary drawing, collision detection, robot path planning.',
    ],
    story: `The research team has GPS coordinates of 30 coral reef survey sites. They need the smallest convex polygon containing all sites — to define the boundary of the legally protected marine zone.

Brute force: for every pair of sites, check whether all others lie on the same side of the connecting line. Three nested considerations, 27,000 checks for 30 sites.

For 300 sites, QuickHull finishes first: find the extreme left and right points, then recursively find the farthest point from the current edge and add it to the hull. The protected zone boundary is drawn. The legal forms are filed. The reef is safe.`,
    complexity: { time: 'O(n³) brute, O(n log n) QuickHull avg', space: 'O(n)', note: 'QuickHull degrades to O(n²) on adversarial inputs.' },
    demo: null,
  },

  38: {
    id: 38,
    name: 'Fake-Coin Problem',
    zone: 'bioluminescent',
    emoji: '⚖️',
    tagline: 'Find the Light Coin With Fewer Weighings',
    difficulty: 2,
    category: 'Geometric & Puzzle Algorithms',
    what: [
      'Among n identical-looking coins, exactly <strong>one is lighter</strong> (counterfeit).',
      'A balance scale compares two groups: left lighter, right lighter, or equal.',
      'Strategy: divide coins into <strong>three equal groups</strong>. Weigh two groups against each other.',
      'If balanced → counterfeit is in the unweighed group. If unbalanced → it\'s in the lighter group.',
      'Each weighing eliminates two-thirds of the candidates.',
      'Minimum weighings needed: <strong>⌈log₃ n⌉</strong>. For 27 coins: exactly 3 weighings.',
    ],
    story: `Among 27 gold coins recovered from a sunken ship near Palawan, one is known to be slightly lighter — a counterfeit planted by the opposing fleet to discredit the crew's findings.

The balance scale is the only tool available. Divide the 27 coins into three groups of 9. Weigh two groups. If balanced, the counterfeit is in the third group. If not, it's in the lighter group.

Three groups, three possible outcomes per weighing — a ternary search. After 3 weighings, exactly one coin remains. <code>3³ = 27</code>. The counterfeit is found. The crew presents it as evidence. The fleet is embarrassed.`,
    complexity: { time: 'O(log₃ n) weighings', space: 'O(1)', note: 'A classic example of decrease-by-a-constant-factor (factor 3).' },
    demo: null,
  },
};
