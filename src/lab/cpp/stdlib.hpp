#pragma once

#include "visualizer.hpp"

template<typename I>
struct Range {
    I first;
    I last;
};

template<typename S>
auto rng(S& sequence) {
    return Range{begin(sequence), end(sequence)};
}

constexpr bool even(int value) {
    return value % 2 == 0;
}

inline double sqrt(double value) {
    return __builtin_sqrt(value);
}

template<typename T>
concept Integer = __is_integral(T) && (!__is_same(T, bool));

template<Integer T>
constexpr T half(T n) {
    return n / 2;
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
