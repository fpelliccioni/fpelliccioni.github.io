#pragma once

namespace lab {
[[clang::import_name("checkpoint")]] void checkpoint(int start, int end);
[[clang::import_name("scope_begin")]] void scope_begin();
[[clang::import_name("scope_array")]] void scope_array(char const* name, int const* first, unsigned long size);
[[clang::import_name("scope_iterator")]] void scope_iterator(char const* name, char const* member,
    int const* first, int const* last, int const* position);
[[clang::import_name("scope_captured_iterator")]] void scope_captured_iterator(char const* name,
    int const* first, int const* last, int const* position);
[[clang::import_name("scope_number")]] void scope_number(char const* name, char const* member, double value);
[[clang::import_name("scope_boolean")]] void scope_boolean(char const* name, bool value);
[[clang::import_name("compare")]] void compare(int const* first0, int const* last0,
    int const* position0, int const* first1, int const* last1, int const* position1);
[[clang::import_name("read")]] void read(int const* first, int const* last, int const* position);
[[clang::import_name("advance")]] void advance(int const* first, int const* last, int const* position);
[[clang::import_name("retreat")]] void retreat(int const* first, int const* last, int const* position);
[[clang::import_name("predicate")]] void predicate(char const* name, int value, bool result);
[[clang::import_name("contract_begin")]] void contract_begin();
[[clang::import_name("contract_end")]] void contract_end();
[[clang::import_name("contract_failure")]] void contract_failure(bool post, int line, int start, int end);

template <typename Condition>
void check_contract(Condition condition, bool post, int line, int start, int end) {
    contract_begin();
    bool const holds = condition();
    contract_end();
    if (!holds) contract_failure(post, line, start, end);
}

template <typename Capture>
auto capture_contract(Capture capture) {
    contract_begin();
    auto value = capture();
    contract_end();
    return value;
}

struct Position {
    int const* position;
    int const* first;
    int const* last;

    friend bool operator==(Position f, Position l) {
        compare(f.first, f.last, f.position, l.first, l.last, l.position);
        return f.position == l.position;
    }

    friend int source(Position f) {
        read(f.first, f.last, f.position);
        return *f.position;
    }

    friend Position successor(Position f) {
        advance(f.first, f.last, f.position);
        return {f.position + 1, f.first, f.last};
    }

    friend Position predecessor(Position l) {
        retreat(l.first, l.last, l.position);
        return {l.position - 1, l.first, l.last};
    }

    friend auto distance(Position f, Position l) {
        return l.position - f.position;
    }

    friend bool readable_counted_range(Position f, int n) {
        return f.first <= f.position && f.position <= f.last
            && 0 <= n && n <= f.last - f.position;
    }

    friend bool readable_bounded_range(Position f, Position l) {
        return f.first == l.first && f.last == l.last
            && f.first <= f.position && f.position <= l.position && l.position <= f.last;
    }
};

template <typename S>
concept IntSequence = requires(S const& sequence) {
    static_cast<int const*>(sequence.data());
    static_cast<unsigned long>(sequence.size());
};

template <typename Snapshot>
void snapshot_scope(Snapshot snapshot) {
    scope_begin();
    snapshot();
}

template <typename Snapshot>
void scoped_checkpoint(int start, int end, Snapshot snapshot) {
    snapshot_scope(snapshot);
    checkpoint(start, end);
}

#ifdef __wasi__
template <typename T>
void snapshot_captured_sequences(T const& value);
#endif

template <typename T>
void snapshot_variable(char const* name, T const& value) {
    if constexpr (__is_same(T, bool)) {
        scope_boolean(name, value);
    } else if constexpr (__is_arithmetic(T)) {
        scope_number(name, nullptr, value);
    } else if constexpr (__is_same(T, Position)) {
        scope_iterator(name, nullptr, value.first, value.last, value.position);
    } else if constexpr (IntSequence<T>) {
        scope_array(name, value.data(), value.size());
#ifdef __wasi__
    } else {
        snapshot_captured_sequences(value);
#endif
    }
}

template <unsigned long N>
void snapshot_variable(char const* name, int const (&data)[N]) {
    scope_array(name, data, N);
}

template <typename P>
auto observe(char const* name, P p) {
    return [name, p](int value) {
        bool const result = p(value);
        predicate(name, value, result);
        return result;
    };
}

template <typename T>
T&& declval();
}

template <unsigned long N>
lab::Position begin(int const (&data)[N]) {
    return {data, data, data + N};
}

template <unsigned long N>
lab::Position end(int const (&data)[N]) {
    return {data + N, data, data + N};
}

template <typename I>
using ValueType = decltype(source(lab::declval<I>()));

template <typename I>
using DistanceType = decltype(distance(lab::declval<I>(), lab::declval<I>()));

template <typename N>
    requires __is_integral(N) && (!__is_same(N, bool))
constexpr N successor(N n) {
    return ++n;
}

template <typename I>
concept Readable = requires(I i) { source(i); };

template <typename T>
concept EqualityComparable = requires(T const& a, T const& b) {
    (a == b) ? 0 : 1;
    (a != b) ? 0 : 1;
};

template <typename T>
concept Regular = EqualityComparable<T> && requires(T a, T const& b) {
    T();
    T(b);
    a = b;
    a.~T();
};

template <typename I>
concept Iterator = EqualityComparable<I> && requires(I i) { i = successor(i); };

template <typename I>
concept BidirectionalIterator = Iterator<I> && requires(I i) { i = predecessor(i); };

template <typename I>
concept ReadableIterator = Readable<I> && Iterator<I>;

template <typename I>
concept ReadableBidirectionalIterator = Readable<I> && BidirectionalIterator<I>;

template <typename P, typename T>
concept UnaryPredicate = requires(P p, T value) { p(value) ? 0 : 1; };

template <typename Proc, typename T>
concept UnaryProcedure = requires(Proc proc, T value) { proc(value); };
