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

template<Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
bool none_of(I f, I l, P p) {
    return all_of(f, l, [&](auto const& v) { return !p(v); });
}
}
