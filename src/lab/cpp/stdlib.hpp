#pragma once

#include "visualizer.hpp"

template<typename I>
struct Range {
    I first;
    I last;
};

template<typename S>
auto rng(S& sequence) {
    if constexpr (lab::IntSequence<S>) {
        int const* const first = sequence.data();
        int const* const last = first + sequence.size();
        return Range{lab::Position{first, first, last}, lab::Position{last, first, last}};
    } else {
        return Range{begin(sequence), end(sequence)};
    }
}

template<unsigned long N>
constexpr auto size(int const (&)[N]) {
    return static_cast<int>(N);
}

constexpr bool even(int value) {
    return value % 2 == 0;
}

constexpr bool odd(int value) {
    return !even(value);
}

// The bundled examples are also built with a freestanding local compiler.
#ifndef __wasi__
inline double sqrt(double value) {
    return __builtin_sqrt(value);
}
#endif

template<typename T>
concept Integer = __is_integral(T) && (!__is_same(T, bool));

template<Integer T>
constexpr T half(T n) {
    return n / 2;
}

template<Integer T>
constexpr T twice(T n) {
    return n + n;
}

template<Integer T>
constexpr T predecessor(T n) {
    return --n;
}

template<Integer T>
constexpr bool zero(T n) {
    return n == 0;
}

template<typename T, typename U>
concept SameAs = __is_same(T, U) && __is_same(U, T);

template<typename R, typename T>
concept Relation = requires(R r, T a, T b) { r(a, b) ? 0 : 1; };

template<typename T>
concept OrderedAdditiveGroup = requires(T a, T b) {
    T{0};
    a = -a;
    a = a + b;
    a = a - b;
    (a < b) ? 0 : 1;
};

namespace lab {
template<typename T, typename U>
struct pair {
    T m0;
    U m1;
};
}

template<Integer T>
using QuotientType = T;

template<typename T>
concept CancellableMonoid = requires(T a, T b) {
    T{0};
    a = a + b;
    a = a - b;
    (a <= b) ? 0 : 1;
};

template<typename T>
concept ArchimedeanMonoid = CancellableMonoid<T> && requires { typename QuotientType<T>; };

template<typename T>
concept HalvableMonoid = ArchimedeanMonoid<T> && requires(T n) { n = half(n); };

template<typename T>
concept EuclideanMonoid = ArchimedeanMonoid<T>;

template<Iterator I>
struct CountedSearchResult {
    I iterator;
    DistanceType<I> remaining;
};

namespace lab {
template<Iterator I>
void snapshot_variable(char const* name, CountedSearchResult<I> const& value) {
    if constexpr (__is_same(I, Position)) {
        scope_iterator(name, ".iterator", value.iterator.first, value.iterator.last, value.iterator.position);
    }
    scope_number(name, ".remaining", value.remaining);
}
}

namespace contracts {
template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
bool all_of(I f, I l, P p) {
    while (f != l) {
        if (!p(source(f))) return false;
        f = successor(f);
    }
    return true;
}
}
