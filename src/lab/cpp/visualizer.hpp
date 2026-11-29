#pragma once

namespace lab {
extern "C" {
[[clang::import_name("checkpoint")]] void checkpoint(int start, int end);
[[clang::import_name("sequence")]] void sequence(int const* data, int size);
[[clang::import_name("begin_position")]] void begin_position();
[[clang::import_name("end_position")]] void end_position();
[[clang::import_name("result_at")]] void result_at(int const* position);
[[clang::import_name("result_boolean")]] void result_boolean(bool value);
[[clang::import_name("integer_variable")]] void integer_variable(char const* name, int value);
[[clang::import_name("compare")]] void compare(int const* f, int const* l);
[[clang::import_name("read")]] void read(int const* position);
[[clang::import_name("advance")]] void advance(int const* position);
[[clang::import_name("predicate")]] void predicate(int value, bool result);
[[clang::import_name("contract_begin")]] void contract_begin();
[[clang::import_name("contract_end")]] void contract_end();
[[clang::import_name("contract_failure")]] void contract_failure(bool post, int line, int start, int end);
}

template<typename Condition>
void check_contract(Condition condition, bool post, int line, int start, int end) {
    contract_begin();
    bool const holds = condition();
    contract_end();
    if (!holds) contract_failure(post, line, start, end);
}

template<typename Capture>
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
        compare(f.position, l.position);
        return f.position == l.position;
    }

    friend int source(Position f) {
        read(f.position);
        return *f.position;
    }

    friend Position successor(Position f) {
        advance(f.position);
        return {f.position + 1, f.first, f.last};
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

template<unsigned long N>
void register_sequence(int const (&data)[N]) {
    sequence(data, N);
}

template<typename P>
auto observe(P p) {
    return [p](int value) {
        bool const result = p(value);
        predicate(value, result);
        return result;
    };
}

template<typename T>
T&& declval();
}

template<unsigned long N>
lab::Position begin(int const (&data)[N]) {
    lab::begin_position();
    return {data, data, data + N};
}

template<unsigned long N>
lab::Position end(int const (&data)[N]) {
    lab::end_position();
    return {data + N, data, data + N};
}

template<typename I>
using ValueType = decltype(source(lab::declval<I>()));

template<typename I>
using DistanceType = decltype(distance(lab::declval<I>(), lab::declval<I>()));

template<typename I>
concept Readable = requires(I i) { source(i); };

template<typename T>
concept EqualityComparable = requires(T const& a, T const& b) {
    (a == b) ? 0 : 1;
    (a != b) ? 0 : 1;
};

template<typename I>
concept Iterator = EqualityComparable<I> && requires(I i) { i = successor(i); };

template<typename P, typename T>
concept UnaryPredicate = requires(P p, T value) { p(value) ? 0 : 1; };

template<typename Proc, typename T>
concept UnaryProcedure = requires(Proc proc, T value) { proc(value); };
