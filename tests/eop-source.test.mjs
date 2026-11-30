import assert from 'node:assert/strict';
import test from 'node:test';
import { constrainTypeParameters, normalizeDefinition, readHeader } from '../scripts/eop-source.mjs';

test('the source import keeps overloads, checks and untranslatable requirements', () => {
  const fixture = String.raw`// Copyright (c) 2009 Alexander Stepanov and Paul McJones

#ifndef EOP_EOP
#define EOP_EOP
// Chapter 6. Iterators
// Exercise 6.2: count with a procedure
template <typename I, typename P, typename J>
    requires(Readable(I) && Iterator(I) && UnaryPredicate(P) &&
        Domain(P) == ValueType(I) && Iterator(J))
J count_if(I f, I l, const P& p, J j)
{
    // Precondition: $\func{readable\_bounded\_range}(f, l)$
    // Precondition: successor(j) is defined for each match.
    while (f != l) {
        if (p(source(f))) j = successor(j);
        f = successor(f);
    }
    return j;
}

template <typename I, typename P>
    requires(Readable(I) && Iterator(I) && UnaryPredicate(P) &&
        ValueType(I) == Domain(P) && Arity(P) == 1)
DistanceType(I) count_if(I f, I l, P p) {
    return count_if(f, l, p, DistanceType(I)(0));
}

// Chapter 7. Coordinate structures
struct wrapper {
    void member() { }
};
bool empty(int x) { return x == 0; }
#endif
`.replaceAll('\n', '\r\n');

  const { functions, exercises } = readHeader(fixture);
  assert.deepEqual([...functions.keys()], ['count_if', 'empty']);
  assert.deepEqual(exercises, ['6.2']);
  const [explicit, defaulted] = functions.get('count_if');
  assert.deepEqual([explicit.arity, defaulted.arity], [4, 3]);
  assert.equal(explicit.chapter, 6);
  assert.equal(functions.get('empty')[0].chapter, 7);

  const code = normalizeDefinition(explicit);
  assert.match(
    code,
    /template <ReadableIterator I, UnaryPredicate<ValueType<I>> P, Iterator J>\nJ count_if/,
  );
  assert.match(code, /P const& p, J j\)\n    pre\(readable_bounded_range\(f, l\)\) \{/);
  assert.match(code, /\/\/ Precondition: successor\(j\) is defined for each match\./);
  const defaultCode = normalizeDefinition(defaulted);
  assert.match(defaultCode, /template <ReadableIterator I, UnaryPredicate<ValueType<I>> P>\n    requires \(Arity<P> == 1\)/);
  assert.match(defaultCode, /return count_if\(f, l, p, DistanceType<I>\(0\)\);/);
});

test('the source import modernizes local aliases and preserves the EoP pair name', () => {
  const code = normalizeDefinition({
    header: 'template<typename T>\npair<QuotientType(T), T> quotient(T a)',
    body: `{
    typedef QuotientType(T) N;
    typedef pair<N, T> Result;
    // typedef QuotientType(T) N;
    return pair<N, T>(N(0), a);
}`,
  });
  assert.match(code, /^template <typename T>\npair<QuotientType<T>, T> quotient/);
  assert.match(code, /using N = QuotientType<T>;/);
  assert.match(code, /using Result = pair<N, T>;/);
  assert.match(code, /\/\/ typedef QuotientType\(T\) N;/);
  assert.match(code, /return pair<N, T>\(N\(0\), a\);/);
});

test('concept applications become constrained type parameters in their original order', () => {
  const examples = [
    ['template <typename T>\n    requires ArchimedeanMonoid<T>\n', 'template <ArchimedeanMonoid T>\n'],
    [
      'template <class T, typename P>\n    requires Regular<T> && UnaryPredicate<P, T>\n',
      'template <Regular T, UnaryPredicate<T> P>\n',
    ],
    [
      'template <typename T, typename U>\n    requires Regular<T> && Constructible<T, U>\n',
      'template <Regular T, typename U>\n    requires Constructible<T, U>\n',
    ],
    [
      'template <typename T, Regular U>\n    requires Regular<T>\n',
      'template <typename T, Regular U>\n    requires Regular<T>\n',
    ],
    [
      'template <typename T>\n    requires Regular<T> || Integer<T>\n',
      'template <typename T>\n    requires Regular<T> || Integer<T>\n',
    ],
  ];
  for (const [source, expected] of examples) assert.equal(constrainTypeParameters(source), expected);
});
