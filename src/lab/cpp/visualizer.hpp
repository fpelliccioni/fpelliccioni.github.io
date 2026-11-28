#pragma once

namespace lab {
extern "C" {
[[clang::import_name("checkpoint")]] void checkpoint(int start, int end);
[[clang::import_name("sequence")]] void sequence(const int* data, int size);
[[clang::import_name("compare")]] void compare();
[[clang::import_name("read")]] void read();
[[clang::import_name("advance")]] void advance();
[[clang::import_name("predicate")]] void predicate(int value, bool result);
[[clang::import_name("output")]] void output(int index);
}

struct Position {
    const int* position;

    friend bool operator!=(Position f, Position l) {
        compare();
        return f.position != l.position;
    }

    friend int source(Position f) {
        read();
        return *f.position;
    }

    friend Position successor(Position f) {
        advance();
        return {f.position + 1};
    }
};

template<typename T>
T&& declval();
}

template<typename I>
using ValueType = decltype(source(lab::declval<I>()));

template<typename I>
concept Readable = requires(I i) { source(i); };

template<typename I>
concept Iterator = requires(I i) { i != i; successor(i); };

template<typename P, typename T>
concept UnaryPredicate = requires(P p, T value) { p(value) ? 0 : 1; };
