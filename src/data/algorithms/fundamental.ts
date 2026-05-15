import type { Algorithm } from '../../types';

export const FUNDAMENTAL_ALGORITHMS: Record<number, Algorithm> = {

  1: {
    id: 1,
    name: "Euclid's Algorithm",
    zone: 'shallows',
    emoji: '⚓',
    tagline: 'The Patrol Boat Problem',
    difficulty: 1,
    category: 'Math & Number Theory',
    what: [
      'Finds the <strong>Greatest Common Divisor (GCD)</strong> of two numbers — the largest number that divides both evenly.',
      'Uses the rule: <code>gcd(m, n) = gcd(n, remainder of m ÷ n)</code>',
      'Keeps replacing the pair with smaller and smaller numbers until the remainder hits zero.',
      'Whatever is left at that point <em>is</em> the GCD.',
      'One of the oldest known algorithms (~300 BC). Still used in modern encryption today.',
    ],
    story: `Boat <strong>Amihan</strong> makes a full patrol loop every <strong>24 hours</strong>. Boat <strong>Habagat</strong> makes one every <strong>18 hours</strong>. The grumpy harbor master at Zambales port needs to know when <em>both</em> boats dock at the same time — so he can collect both logbooks in one trip.

Euclid's algorithm gives him the answer: every <strong>6 hours</strong>. He brews one cup of coffee, waits, and collects both logs without leaving his chair.`,
    complexity: { time: 'O(log min(m,n))', space: 'O(1)', note: 'Shrinks the problem logarithmically every step.' },
    demo: 'gcd',
    demoLabel: "Try Euclid's Algorithm",
  },

  2: {
    id: 2,
    name: 'Consecutive Integer Checker',
    zone: 'shallows',
    emoji: '🔢',
    tagline: 'The Long Road to the Same Answer',
    difficulty: 1,
    category: 'Math & Number Theory',
    what: [
      'Solves the same GCD problem as Euclid — but takes the <strong>long road</strong>.',
      'Starts at the smaller of the two numbers and checks downward <em>one by one</em>.',
      'Tests each candidate: does it divide both numbers evenly?',
      'Stops the moment it finds the first one that does.',
      'Always gets the right answer — just <em>slowly</em>, and with a lot of unnecessary checking.',
    ],
    story: `Marine researcher <strong>Ate Cora</strong> has two reef transect ropes — one 60m long, one 24m long. She needs equal segments for a synchronized coral survey.

She starts checking at 24m: nope. 23m: nope. 22, 21, 20, 19... still nope. She finally hits <strong>12m</strong> and both ropes divide evenly.

Meanwhile, the intern who used Euclid's algorithm finished before Ate Cora reached 20m — and has already gone for <em>merienda</em>.`,
    complexity: { time: 'O(min(m,n))', space: 'O(1)', note: 'Same answer as Euclid. Dramatically more steps.' },
    demo: 'gcd',
    demoLabel: 'Compare Both Algorithms',
  },

  18: {
    id: 18,
    name: 'Max Element',
    zone: 'reef',
    emoji: '🐢',
    tagline: "Dodong's Sticky Note",
    difficulty: 1,
    category: 'Math & Fundamentals',
    what: [
      'Scans an entire array once, from start to finish.',
      'Keeps a running record of the <strong>largest value</strong> seen so far (<code>maxval</code>).',
      'Updates the record whenever a new element beats the current maximum.',
      'Returns the maximum after one complete pass.',
      'Always runs exactly <strong>n−1 comparisons</strong> — no best case or worst case. Always the same.',
    ],
    story: `Every season, the research team photographs 80 sea turtles at Tubbataha Reef. The competitive intern <strong>Dodong</strong> needs to find the longest turtle ever measured this cycle.

He pulls out the logbook, points at entry 1, writes the length on a sticky note, then moves to entry 2. If it's longer, the sticky note gets updated. He goes through <em>all 80 entries</em> — whether the record-breaker was first or last.

That sticky note is <code>maxval</code>. Those 80 turtles are the array. <strong>Dodong's obsessive methodology is Max Element.</strong>`,
    complexity: { time: 'Θ(n)', space: 'O(1)', note: 'Exactly n−1 comparisons. No variation possible.' },
    demo: 'max-element',
    demoLabel: 'Watch Max Element Run',
  },

  19: {
    id: 19,
    name: 'Factorial',
    zone: 'reef',
    emoji: '6️⃣',
    tagline: '720 Ways to Argue About Dive Order',
    difficulty: 1,
    category: 'Math & Fundamentals',
    what: [
      'Computes <code>n!</code> — the product of every integer from 1 up to n.',
      'Calls a smaller version of itself: <code>n! = n × (n−1)!</code>',
      'Keeps calling until the base case: <code>0! = 1</code>',
      'Each recursive call adds exactly <strong>one multiplication</strong>.',
      'Recurrence: <code>M(n) = M(n−1) + 1</code>, which solves to simply <strong>n</strong>.',
    ],
    story: `The six divers aboard the paper submarine are locked in a petty argument about who enters the water first. Kapitan Romy announces they will vote on every possible rotation democratically.

How many rotations? That's <strong>6! = 720</strong> different orderings. The recursive computation figures this out in exactly 6 multiplications and returns the answer before Kapitan Romy finishes his coffee.

The democratic vote takes <em>four and a half hours</em>. Nobody is happy with the result. The algorithm, at least, behaved perfectly.`,
    complexity: { time: 'Θ(n)', space: 'O(n) stack', note: 'Linear multiplications, factorial result.' },
    demo: 'factorial',
    demoLabel: 'Compute Factorial',
  },

  21: {
    id: 21,
    name: 'Exponentiation (Decrease-by-Half)',
    zone: 'shallows',
    emoji: '⚡',
    tagline: 'Squaring Is Faster Than Multiplying',
    difficulty: 2,
    category: 'Math & Number Theory',
    what: [
      'Computes <code>a<sup>n</sup></code> by repeatedly <strong>squaring</strong> instead of multiplying one by one.',
      'If n is even: <code>a<sup>n</sup> = (a<sup>n/2</sup>)<sup>2</sup></code>',
      'If n is odd: <code>a<sup>n</sup> = a · (a<sup>(n−1)/2</sup>)<sup>2</sup></code>',
      'Each step halves the exponent — the problem shrinks logarithmically.',
      'Total multiplications: <strong>⌊log₂ n⌋</strong> — dramatically fewer than n−1 for large n.',
    ],
    story: `The submarine's navigation computer needs to compute a sonar amplification factor: <code>2<sup>100</sup></code>. Brute force requires 99 multiplications. This algorithm needs only <strong>7</strong>.

Each step, the exponent is cut in half. Like folding a piece of paper — each fold doubles the thickness while the number of remaining folds needed shrinks by one. The chief engineer keeps both methods on her clipboard and reaches for this one every time n exceeds single digits.`,
    complexity: { time: 'O(log n)', space: 'O(log n) stack', note: 'Exponentiation by squaring. Same as fast modular exponentiation used in cryptography.' },
    demo: null,
  },

  22: {
    id: 22,
    name: 'Unique Elements',
    zone: 'shallows',
    emoji: '🔍',
    tagline: 'Is Every Specimen Truly New?',
    difficulty: 1,
    category: 'Math & Fundamentals',
    what: [
      'Determines whether all elements in an array are <strong>distinct</strong>.',
      'Brute-force: compare every pair of elements — if any two match, return false.',
      'Two nested loops: outer loop picks element i, inner loop checks all j > i.',
      '<strong>Worst case</strong>: all elements are unique — must check every pair.',
      'Total comparisons: <code>n(n−1)/2</code> — the same count as Selection Sort comparisons.',
    ],
    story: `Before logging a specimen as a new discovery, the crew must verify it hasn't already been catalogued. The brute-force check: compare every entry against every other entry.

For a logbook of 10 specimens, that's 45 comparisons. For 100 specimens, 4,950. For 1,000 — nearly half a million.

<strong>Dodong</strong>, whose job it is to run this check, has suggested presorting the logbook first — after which duplicates would be adjacent, reducing the check to O(n). The chief engineer notes this on her clipboard as a transform-and-conquer insight.`,
    complexity: { time: 'O(n²)', space: 'O(1)', note: 'Brute force. Presorting first reduces to O(n log n) + O(n).' },
    demo: null,
  },

  23: {
    id: 23,
    name: 'Middle-School Procedure (GCD)',
    zone: 'shallows',
    emoji: '🧮',
    tagline: 'The Long Way Through Prime Factors',
    difficulty: 2,
    category: 'Math & Number Theory',
    what: [
      'Finds GCD by factoring both numbers into <strong>prime components</strong> first.',
      'Step 1: Find prime factorizations of both m and n.',
      'Step 2: Identify the <strong>common prime factors</strong> and their minimum exponents.',
      'Step 3: Multiply those common primes together — that product is the GCD.',
      'Conceptually clean but computationally slower than Euclid for large numbers.',
    ],
    story: `The old harbor master at Puerto Princesa uses neither Euclid's algorithm nor Amihan's consecutive checking. He factors both numbers into primes first — the way he was taught in grade school.

<code>48 = 2⁴ × 3</code>. <code>36 = 2² × 3²</code>. The common factors are <code>2² × 3 = 12</code>. GCD is 12.

It's slower than Euclid, especially when the numbers are large and factoring them is expensive. But the harbor master argues it's more <em>educational</em>. His retirement is overdue but, like his method, perfectly dignified.`,
    complexity: { time: 'Depends on factorization method', space: 'O(log n)', note: 'Factorization is the bottleneck — expensive for large numbers.' },
    demo: null,
  },

  24: {
    id: 24,
    name: 'Sieve of Eratosthenes',
    zone: 'shallows',
    emoji: '🔵',
    tagline: 'Cross Out Everything That Is Not Prime',
    difficulty: 1,
    category: 'Math & Number Theory',
    what: [
      'Generates all prime numbers up to a given integer <code>n</code>.',
      'Start with a list of all integers from 2 to n.',
      'Cross out all multiples of 2 (starting from 4), then multiples of 3 (from 9), then 5, 7...',
      'Continue for each prime up to <code>√n</code> — no need to go further.',
      'Whatever remains uncrossed is prime.',
      'Efficiency: <strong>O(n log log n)</strong> — extremely fast for generating all primes at once.',
    ],
    story: `The submarine's radio operator, <strong>Bongbong</strong>, needs a list of all prime frequencies for secure channel selection — every prime number up to 1,000.

Rather than testing each of the 1,000 frequencies individually (which would be Sequential Search applied to primality), he uses the sieve: write all numbers 2 through 1,000. Cross out multiples of 2. Cross out multiples of 3. Cross out multiples of 5. Continue through all primes up to √1000 ≈ 31.

What remains uncrossed is prime. He is done in minutes. The key insight: each composite number is crossed out exactly once — by its smallest prime factor.`,
    complexity: { time: 'O(n log log n)', space: 'O(n)', note: 'Fastest known algorithm for generating all primes up to n.' },
    demo: null,
  },

  25: {
    id: 25,
    name: 'Brute-Force Exponentiation',
    zone: 'shallows',
    emoji: '🔁',
    tagline: 'Multiply Until You Get There',
    difficulty: 1,
    category: 'Math & Fundamentals',
    what: [
      'Computes <code>a<sup>n</sup></code> by multiplying <code>a</code> by itself <code>n</code> times.',
      'Initialize result to 1. Multiply by <code>a</code> in a loop that runs <code>n</code> times.',
      'Exactly <strong>n−1 multiplications</strong> — same count as Max Element comparisons.',
      'Correct for any a and non-negative n.',
      'For large n, far slower than Algorithm 21 (Exponentiation by Squaring).',
    ],
    story: `The submarine's cook, who moonlights as a self-taught mathematician, computes <code>2<sup>10</sup></code> by hand: <code>2 × 2 = 4, × 2 = 8, × 2 = 16...</code> Nine multiplications later, he has 1,024.

The navigator uses Algorithm 21 and finishes in 4 steps.

For <code>2<sup>100</sup></code>, the cook needs 99 multiplications. The navigator needs 7. The cook's coffee is still warm. His answer is still not ready. The navigator has already moved on to the next calculation.

Both answers are correct. The journey is the difference.`,
    complexity: { time: 'O(n)', space: 'O(1)', note: 'Exactly n−1 multiplications. Simple but slow for large n.' },
    demo: null,
  },

  26: {
    id: 26,
    name: 'Russian Peasant Multiplication',
    zone: 'shallows',
    emoji: '✂️',
    tagline: 'Halve One, Double the Other, Add the Odd Ones',
    difficulty: 2,
    category: 'Math & Number Theory',
    what: [
      'Multiplies m × n without conventional multiplication.',
      'Write m and n in two columns. Repeatedly halve m (discard remainders) and double n.',
      'Stop when m reaches 1.',
      'Add up all values in the n-column where the corresponding m-column value is <strong>odd</strong>.',
      'The sum equals the product m × n.',
      'Related to binary representation — it\'s essentially multiplication in base 2.',
    ],
    story: `A visiting Russian physicist joins the expedition. During a power outage, a crewmate asks him to multiply 19 × 43 without a calculator.

He writes two columns: <code>19 | 43</code>. Halve 19, double 43: <code>9 | 86</code>. Again: <code>4 | 172</code>. <code>2 | 344</code>. <code>1 | 688</code>.

Now he adds the right column wherever the left column is odd: <code>43 + 86 + 688 = 817</code>.

The crew watches in baffled silence. He checks: <code>19 × 43 = 817</code>. Correct. He smiles and goes back to sleep. It works because halving the left column in binary is just reading off the bits — and the odd rows mark which powers of 2 are in the binary expansion of m.`,
    complexity: { time: 'O(log m)', space: 'O(1)', note: 'Equivalent to binary multiplication. Used historically before electronic computers.' },
    demo: null,
  },
};
