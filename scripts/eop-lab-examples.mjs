// Runnable inputs and expected results for the source importer.
// Add only examples that already have a TypeScript entry and a checked page reference.
export const eopLabExamples = {
  euclidean_norm: {
    demo: [
      'auto const result = euclidean_norm(3.0, 4.0);',
      'auto const result3 = euclidean_norm(3.0, 4.0, 12.0);',
    ],
    expected: { result: 5, result3: 13 },
  },
  euclidean_norm_3: {
    source: 'euclidean_norm',
    arity: 3,
    demo: ['auto const result = euclidean_norm(3.0, 4.0, 12.0);'],
    expected: { result: 13 },
  },
  slow_remainder: numeric(29, 6, 5),
  slow_quotient: numeric(29, 6, 4),
  largest_doubling: numeric(29, 6, 24),
  remainder_nonnegative_iterative: {
    ...numeric(29, 6, 5),
    dependencies: ['largest_doubling'],
  },
  subtractive_gcd: numeric(42, 30, 6),
  find_if_unguarded: {
    predicate: 1,
    demo: [
      'int const data[] = {1, 3, 8, 5, 6};',
      'auto const f = begin(data);',
      'auto const result = find_if_unguarded(f, even);',
    ],
    expected: { result: { index: 2 } },
  },
  find_if_not_unguarded: {
    predicate: 1,
    demo: [
      'int const data[] = {2, 4, 7, 8};',
      'auto const f = begin(data);',
      'auto const result = find_if_not_unguarded(f, even);',
    ],
    expected: { result: { index: 2 } },
  },
  find_backward_if: {
    predicate: 2,
    demo: [
      'int const data[] = {2, 3, 8, 5, 7};',
      'auto const [f, l] = rng(data);',
      'auto const result = find_backward_if(f, l, even);',
    ],
    expected: { result: { index: 3 } },
  },
  find_backward_if_not_unguarded: {
    predicate: 1,
    demo: [
      'int const data[] = {1, 3, 8, 6};',
      'auto const l = end(data);',
      'auto const result = find_backward_if_not_unguarded(l, even);',
    ],
    expected: { result: { index: 1 } },
  },
};

function numeric(a, b, result) {
  return {
    demo: (name) => [`auto const result = ${name}(${a}, ${b});`],
    expected: { result },
  };
}
