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
