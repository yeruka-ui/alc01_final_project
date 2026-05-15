import type { Algorithm } from '../../types';

export const DYNAMIC_ALGORITHMS: Record<number, Algorithm> = {

  39: {
    id: 39,
    name: 'Coin-Row Problem',
    zone: 'seafloor',
    emoji: '🪙',
    tagline: 'Pick the Most Value Without Taking Two in a Row',
    difficulty: 2,
    category: 'Dynamic Programming',
    what: [
      'Given a row of coins with various values, pick up coins to <strong>maximize total value</strong> — but you cannot pick two adjacent coins.',
      'Let <code>F(n)</code> = max value collectible from the first n coins.',
      'Recurrence: <code>F(n) = max(c_n + F(n−2), F(n−1))</code> — either take coin n (and skip n−1) or skip coin n.',
      'Base cases: <code>F(0) = 0</code>, <code>F(1) = c_1</code>.',
      'Build the table bottom-up — each cell depends only on the previous two.',
      'Greedy fails here: always taking the largest visible coin can miss better combinations.',
    ],
    story: `A row of 10 treasure coins of varying values was found near the submarine at the seafloor: <code>5, 1, 2, 10, 6, 2, 9, 3, 7, 4</code>. You can collect any coins, but not two that are next to each other — they are connected by fragile coral that will break if you disturb both.

<strong>Greedy fails</strong>: taking the largest visible coin (10) and then the largest remaining (9) gives 19, but misses the optimal: 5 + 10 + 9 + 7 = 31.

Dynamic programming builds the table from left to right. Every cell encodes the best possible answer for that many coins. The final cell holds the answer. No coin combination is tried twice.`,
    complexity: { time: 'O(n)', space: 'O(n) table, reducible to O(1)', note: 'Requires only the previous two values — space can be reduced.' },
    demo: null,
  },

  40: {
    id: 40,
    name: 'Change-Making Problem',
    zone: 'seafloor',
    emoji: '💰',
    tagline: 'Minimum Coins for Exact Change',
    difficulty: 2,
    category: 'Dynamic Programming',
    what: [
      'Given coin denominations and a target amount n, find the <strong>minimum number of coins</strong> to make exact change.',
      'Let <code>d(j)</code> = min coins to make amount j.',
      'Recurrence: <code>d(j) = min_{i: c_i ≤ j} { d(j − c_i) + 1 }</code> — try every denomination that fits.',
      'Base case: <code>d(0) = 0</code>.',
      'Fill the table for all amounts 1 through n.',
      'Greedy (always use largest coin) <strong>fails for unusual denomination sets</strong> — DP always finds the true minimum.',
    ],
    story: `The submarine's vending machine (don't ask why a submarine has one) accepts only centavo coins: 1¢, 5¢, 10¢, and 25¢. It needs to give change for 41 centavos.

Greedy says: 25¢ + 10¢ + 5¢ + 1¢ = 4 coins. That works here.

But for denominations like 1¢, 3¢, and 4¢ making change for 6¢: greedy picks 4¢ + 1¢ + 1¢ = 3 coins, while the DP answer is 3¢ + 3¢ = 2 coins.

The DP table checks every denomination for every target amount. It cannot be fooled by locally tempting large coins. It always returns the globally minimum count.`,
    complexity: { time: 'O(n × m)', space: 'O(n)', note: 'n = target amount, m = number of coin denominations.' },
    demo: null,
  },

  41: {
    id: 41,
    name: 'Coin-Collecting Problem',
    zone: 'seafloor',
    emoji: '🤖',
    tagline: 'The Robot That Can Only Go Right or Down',
    difficulty: 2,
    category: 'Dynamic Programming',
    what: [
      'A robot starts at the top-left cell of an n×m grid. It can only move <strong>right or down</strong>. It ends at the bottom-right.',
      'Some cells contain valuable nodules; collect as many as possible.',
      'Let <code>F[i][j]</code> = max nodules collectible reaching cell (i, j).',
      'Recurrence: <code>F[i][j] = C[i][j] + max(F[i−1][j], F[i][j−1])</code>.',
      'Fill the table row by row. The answer is in <code>F[n][m]</code>.',
    ],
    story: `A robotic collection drone is released at the top-left corner of a 4×5 section of the seafloor. Its motors only move right or down. Some grid cells contain valuable mineral nodules; others are bare rock.

What path collects the most nodules?

The DP table fills naturally: each cell records the best total reachable from the start. A cell can be reached from above or from the left — take whichever brought more nodules. The drone doesn't backtrack. It doesn't need to: the table already contains the globally optimal path, computed in a single pass.

The crew retrieves the drone from the bottom-right corner. The nodule count is logged. The best path is traced back through the table.`,
    complexity: { time: 'O(n × m)', space: 'O(n × m)', note: 'Reducible to O(m) space by computing one row at a time.' },
    demo: null,
  },

  42: {
    id: 42,
    name: 'Knapsack Problem (DP)',
    zone: 'seafloor',
    emoji: '🎒',
    tagline: 'Most Valuable Specimens That Fit the Container',
    difficulty: 3,
    category: 'Dynamic Programming',
    what: [
      'Given n items with weights and values, and a capacity W, find the <strong>most valuable subset</strong> that fits.',
      'Let <code>V[i][j]</code> = max value using the first i items with remaining capacity j.',
      'Recurrence: if item i fits (<code>w_i ≤ j</code>): <code>V[i][j] = max(V[i−1][j], v_i + V[i−1][j−w_i])</code>.',
      'If item i does not fit: <code>V[i][j] = V[i−1][j]</code>.',
      'Fill the 2D table bottom-up. Backtrack to recover which items were selected.',
      'O(n × W) — exponentially better than brute force O(2ⁿ) when W is modest.',
    ],
    story: `Same specimen selection problem as Algorithm 31 — 60 specimens, 50kg container limit — but now approached with dynamic programming.

Brute force tried all <code>2⁶⁰</code> subsets: more than a quintillion. DP builds a table with 60 rows and 5,000 columns: a mere 300,000 entries.

Each entry asks: "what's the best value I can achieve using the first i specimens with j kilograms of space?" Fill the table. Read the answer from the bottom-right corner. Trace back the selections.

The container is loaded. The optimal scientific haul is aboard. No subset was tried twice. No time was wasted.`,
    complexity: { time: 'O(n × W)', space: 'O(n × W) reducible to O(W)', note: 'Pseudo-polynomial — efficient when W is not exponentially large.' },
    demo: null,
  },
};
