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
