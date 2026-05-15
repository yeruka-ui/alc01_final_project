import type { Algorithm } from '../../types';

export const ANALYSIS_ALGORITHMS: Record<number, Algorithm> = {

  3: {
    id: 3,
    name: 'Nonrecursive Algorithm Analysis',
    zone: 'reef',
    emoji: '📋',
    tagline: "The Chief Engineer's Clipboard",
    difficulty: 2,
    category: 'Algorithm Analysis',
    what: [
      'Not a problem-solver — a <strong>measuring method</strong> for loop-based algorithms.',
      '① Identify <code>n</code> — the input size.',
      '② Find the <strong>basic operation</strong> — the step inside the innermost loop.',
      '③ Count how many times it runs as a function of <code>n</code>.',
      '④ Simplify to an order of growth: <code>O(n)</code>, <code>O(n²)</code>, <code>O(log n)</code>...',
      'Three scenarios: <strong>best case</strong> (luckiest input), <strong>worst case</strong> (cruelest input), <strong>average case</strong> (needs proper probability math — NOT just averaging best and worst).',
    ],
    story: `Before the crew dives, the chief engineer times every procedure in the submarine's manual with a stopwatch and a clipboard.

Nonrecursive analysis <em>is</em> that clipboard — it counts the steps in every loop, produces the formula, and tells the crew exactly how long each maneuver will take before they are 200 meters underwater with no way to double-check.`,
    complexity: { time: 'Varies by algorithm', space: 'Varies', note: 'This is the tool you use to measure other algorithms.' },
    demo: null,
  },

  4: {
    id: 4,
    name: 'Recursive Algorithm Analysis',
    zone: 'reef',
    emoji: '🌀',
    tagline: "Unrolling the Turtle's Maneuver",
    difficulty: 2,
    category: 'Algorithm Analysis',
    what: [
      'The measuring method for algorithms that <strong>call themselves</strong> on a smaller version of the same problem.',
      'Cannot be measured with a simple loop count — needs a <strong>recurrence relation</strong>.',
      'A recurrence relation says: "cost for size n = cost for smaller size + work this step adds."',
      'Solved by <strong>backward substitution</strong> — keep unrolling the equation until a pattern appears.',
    ],
    story: `The turtle's shell-stacking maneuver calls itself. You cannot time it with a stopwatch on the first move alone.

You write down the recurrence — <em>"this maneuver for n shells costs twice the maneuver for n−1 shells, plus one move"</em> — and then unroll it step by step until you see the full cost hiding inside the recursion.

That unrolling is <strong>backward substitution</strong>. The crew does this before deciding whether the turtle's plan is feasible before the tide comes in.`,
    complexity: { time: 'Varies by recurrence', space: 'Varies', note: 'Backward substitution reveals the closed-form solution.' },
    demo: null,
  },
};
