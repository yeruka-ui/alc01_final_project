import type { Algorithm } from '../../types';

export const COMPLEXITY_ALGORITHMS: Record<number, Algorithm> = {

  52: {
    id: 52,
    name: 'The Halting Problem',
    zone: 'seafloor',
    emoji: '∞',
    tagline: 'Some Problems Are Provably Unsolvable',
    difficulty: 3,
    category: 'Complexity Theory',
    what: [
      'Asks: can any algorithm determine whether <em>any arbitrary program</em> will eventually halt or run forever?',
      'Proven <strong>undecidable</strong> by Alan Turing in 1936 — no such algorithm can exist.',
      'Proof by contradiction: assume algorithm H decides halting. Construct program D that halts iff H says it does not. Apply D to itself → paradox.',
      'Establishes the <strong>limits of computation</strong> — some problems are not merely hard, they are provably, absolutely unsolvable.',
      'The foundation of computational complexity theory. Implies other undecidable problems via reduction.',
    ],
    story: `The paper submarine reaches the deepest point — and finds something unexpected at the very bottom of the seafloor: a question with no answer.

<em>Can a program determine whether any given program will halt or run forever?</em>

Turing proved in 1936 that no such algorithm can exist. Assume it does — call it H. Now build a program D that does the opposite of what H predicts when applied to itself. D applied to itself creates a logical paradox. Therefore H cannot exist.

The Philippine Sea has its mysteries, but none as deep as the limits of computation itself. Some depths are unreachable — not because we lack the equipment, but because mathematics forbids it.`,
    complexity: { time: 'Undecidable — no algorithm exists', space: 'N/A', note: 'Proven undecidable. Not NP-hard — beyond NP entirely.' },
    demo: null,
  },
};
