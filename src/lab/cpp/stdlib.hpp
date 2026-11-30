#pragma once

#include "visualizer.hpp"

#ifdef __wasi__
namespace lab {
template <typename S> inline constexpr bool linked_sequence = false;
template <typename T, typename A> inline constexpr bool linked_sequence<std::list<T, A>> = true;
template <typename T, typename A> inline constexpr bool linked_sequence<std::forward_list<T, A>> = true;

[[clang::import_name("linked_snapshot")]] void linked_snapshot(void const* owner, bool bidirectional,
    int const* values, unsigned long size, char const* name, char const* member, int index);
[[clang::import_name("linked_operation")]] void linked_operation(int operation,
    void const* owner, int index, void const* other = nullptr, int other_index = 0);

template <typename S>
struct LinkedPosition {
    using I = typename S::const_iterator;
    static constexpr bool bidirectional = std::bidirectional_iterator<I>;
    S const* sequence;
    I position;

    int snapshot(char const* name = nullptr, char const* member = nullptr, bool show_position = true) const
        requires std::same_as<typename S::value_type, int> {
        std::vector<int> values;
        int index = -1;
        for (auto it = sequence->begin(); it != sequence->end(); ++it) {
            if (it == position) index = static_cast<int>(values.size());
            values.push_back(*it);
        }
        if (position == sequence->end()) index = static_cast<int>(values.size());
        linked_snapshot(sequence, bidirectional, values.data(), values.size(), name, member, show_position ? index : -1);
        return index;
    }

    friend bool operator==(LinkedPosition f, LinkedPosition l) {
        if constexpr (std::same_as<typename S::value_type, int>) {
            int const first = f.snapshot();
            int const last = l.snapshot();
            linked_operation(0, f.sequence, first, l.sequence, last);
        }
        return f.sequence == l.sequence && f.position == l.position;
    }

    friend auto source(LinkedPosition f) {
        if constexpr (std::same_as<typename S::value_type, int>) linked_operation(1, f.sequence, f.snapshot());
        return *f.position;
    }

    friend LinkedPosition successor(LinkedPosition f) {
        if constexpr (std::same_as<typename S::value_type, int>) linked_operation(2, f.sequence, f.snapshot());
        ++f.position;
        return f;
    }

    friend LinkedPosition predecessor(LinkedPosition l) requires bidirectional {
        if constexpr (std::same_as<typename S::value_type, int>) linked_operation(3, l.sequence, l.snapshot());
        --l.position;
        return l;
    }

    friend auto distance(LinkedPosition f, LinkedPosition l) {
        return std::distance(f.position, l.position);
    }

    friend bool readable_bounded_range(LinkedPosition f, LinkedPosition l) {
        if (f.sequence != l.sequence) return false;
        for (auto it = f.position; it != f.sequence->end(); ++it) {
            if (it == l.position) return true;
        }
        return l.position == f.sequence->end();
    }

    friend bool readable_counted_range(LinkedPosition f, int n) {
        if (n < 0) return false;
        auto it = f.position;
        while (n > 0 && it != f.sequence->end()) {
            ++it;
            --n;
        }
        return n == 0;
    }
};

template <typename S>
void snapshot_variable(char const* name, LinkedPosition<S> const& value) {
    if constexpr (std::same_as<typename S::value_type, int>) value.snapshot(name);
}

template <typename S>
    requires linked_sequence<S> && std::same_as<typename S::value_type, int>
void snapshot_variable(char const* name, S const& sequence) {
    LinkedPosition<S>{&sequence, sequence.end()}.snapshot(name, nullptr, false);
}

template <typename T>
constexpr bool is_lambda_closure() {
    return std::string_view(__PRETTY_FUNCTION__).find("[T = (lambda at ") != std::string_view::npos;
}

struct CaptureLabels {
    char const* const* names = nullptr;
    unsigned long size = 0;
};

template <typename T> inline CaptureLabels capture_labels;

template <typename T, typename... Labels>
void set_capture_labels(T const&, Labels... labels) {
    static char const* const names[] = {labels...};
    capture_labels<T> = {names, sizeof...(labels)};
}

inline void snapshot_captured_position(char const* label, Position const& capture) {
    if (label) scope_captured_iterator(label, capture.first, capture.last, capture.position);
    else scope_array(nullptr, capture.first, capture.last - capture.first);
}

template <typename S>
void snapshot_reachable_sequence(LinkedPosition<S> const& capture, char const*) {
    if constexpr (std::same_as<typename S::value_type, int>) capture.snapshot("", nullptr, false);
}

template <typename T>
void snapshot_reachable_sequence(T const& capture, char const* label) {
    if constexpr (std::same_as<T, Position>) {
        snapshot_captured_position(label, capture);
    } else if constexpr (IntSequence<T>) {
        scope_array(nullptr, capture.data(), capture.size());
    } else if constexpr (std::is_bounded_array_v<T> && std::same_as<std::remove_extent_t<T>, int>) {
        scope_array(nullptr, capture, std::extent_v<T>);
    } else if constexpr (linked_sequence<T>) {
        if constexpr (std::same_as<typename T::value_type, int>) snapshot_variable("", capture);
    } else {
        snapshot_captured_sequences(capture);
    }
}

struct CaptureSnapshot {
    CaptureLabels labels;
    unsigned long capture_index = 0;
    char const* label = nullptr;
    unsigned long position_indent = 0;
    Position position{};

    void select_capture(std::string_view indent) {
        if (indent.size() == 2) {
            label = capture_index < labels.size ? labels.names[capture_index] : nullptr;
            ++capture_index;
        }
    }

    template <typename... Args>
    void operator()(char const*, Args const&...) {}

    void operator()(char const*, char const* indent, char const* type, char const*) {
        select_capture(indent);
        // Clang expands an aggregate captured by value field by field.
        std::string_view name = type;
        if (name.starts_with("const ")) name.remove_prefix(6);
        if (name == "lab::Position" || name == "Position") {
            position_indent = std::char_traits<char>::length(indent) + 2;
            position = {};
        }
    }

    template <typename T>
    void operator()(char const* format, char const* indent, char const*, char const* field, T const& value) {
        select_capture(indent);
        if constexpr (std::is_pointer_v<T>) {
            using Pointee = std::remove_pointer_t<T>;
            if constexpr (std::is_object_v<Pointee> && (!std::is_volatile_v<Pointee>)) {
                // Clang passes the address of a field with *%p, rather than its value.
                if (std::string_view(format).ends_with("*%p\n")) {
                    if (value) snapshot_reachable_sequence(*value, label);
                } else if constexpr (std::same_as<Pointee, int const>) {
                    if (position_indent != std::char_traits<char>::length(indent)) return;
                    if (std::string_view(field) == "position") position.position = value;
                    else if (std::string_view(field) == "first") position.first = value;
                    else if (std::string_view(field) == "last") {
                        position.last = value;
                        if (position.first && position.last) snapshot_captured_position(label, position);
                        position_indent = 0;
                    }
                }
            }
        }
    }
};

template <typename T>
void snapshot_captured_sequences(T const& value) {
    if constexpr (is_lambda_closure<T>()) {
        CaptureSnapshot snapshot{capture_labels<T>};
        __builtin_dump_struct(&value, snapshot);
    }
}
}
#else
namespace lab {
template <typename T, typename... Labels>
void set_capture_labels(T const&, Labels...) {}
}
#endif

template <typename I>
struct Range {
    I first;
    I last;
};

template <typename S>
auto rng(S& sequence) {
    if constexpr (lab::IntSequence<S>) {
        int const* const first = sequence.data();
        int const* const last = first + sequence.size();
        return Range{lab::Position{first, first, last}, lab::Position{last, first, last}};
#ifdef __wasi__
    } else if constexpr (lab::linked_sequence<std::remove_cv_t<S>>) {
        using Position = lab::LinkedPosition<std::remove_cv_t<S>>;
        return Range{Position{&sequence, sequence.cbegin()}, Position{&sequence, sequence.cend()}};
#endif
    } else {
        return Range{begin(sequence), end(sequence)};
    }
}

template <unsigned long N>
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

template <typename T>
concept Integer = __is_integral(T) && (!__is_same(T, bool));

template <Iterator I, Integer N>
I successor(I f, N n) {
    // Precondition: n is nonnegative and each advance from f is defined.
    while (n > 0) {
        f = successor(f);
        --n;
    }
    return f;
}

template <Integer T>
constexpr T half(T n) {
    return n / 2;
}

template <Integer T>
constexpr T half_nonnegative(T n) {
    return half(n);
}

template <Integer T>
constexpr T binary_scale_up_nonnegative(T n, int exponent) {
    // Precondition: n and exponent are nonnegative, the shift is valid, and the result fits in T.
    return static_cast<T>(n << exponent);
}

template <Integer T>
constexpr T twice(T n) {
    return n + n;
}

template <Integer T>
constexpr T predecessor(T n) {
    return --n;
}

template <Integer T>
constexpr bool zero(T n) {
    return n == 0;
}

template <typename T, typename U>
concept SameAs = __is_same(T, U) && __is_same(U, T);

template <typename F, typename T>
concept Transformation = requires(F f, T const& value) {
    { f(value) } -> SameAs<T>;
};

using OrbitDistance = unsigned long long;

template <typename T>
struct OrbitStructure {
    OrbitDistance distance;
    OrbitDistance cycleSteps;
    T point;
};

template <typename R, typename T>
concept Relation = requires(R r, T a, T b) { r(a, b) ? 0 : 1; };

template <typename T>
concept OrderedAdditiveGroup = requires(T a, T b) {
    T{0};
    a = -a;
    a = a + b;
    a = a - b;
    (a < b) ? 0 : 1;
};

namespace lab {
template <typename T, typename U>
struct pair {
    T m0;
    U m1;
};
}

using lab::pair;

template <Integer T>
using QuotientType = T;

template <typename T>
concept CancellableMonoid = requires(T a, T b) {
    T{0};
    a = a + b;
    a = a - b;
    (a <= b) ? 0 : 1;
};

template <typename T>
concept ArchimedeanMonoid = CancellableMonoid<T> && requires { typename QuotientType<T>; };

template <typename T>
concept HalvableMonoid = ArchimedeanMonoid<T> && requires(T n) { n = half(n); };

template <typename T>
concept EuclideanMonoid = ArchimedeanMonoid<T>;

template <Iterator I>
struct CountedSearchResult {
    I iterator;
    DistanceType<I> remaining;
};

namespace lab {
template <Iterator I>
void snapshot_variable(char const* name, CountedSearchResult<I> const& value) {
    if constexpr (__is_same(I, Position)) {
        scope_iterator(name, ".iterator", value.iterator.first, value.iterator.last, value.iterator.position);
#ifdef __wasi__
    } else if constexpr (requires { value.iterator.snapshot(name, ".iterator"); }) {
        value.iterator.snapshot(name, ".iterator");
#endif
    }
    scope_number(name, ".remaining", value.remaining);
}
}

namespace contracts {
template <Iterator I, typename P>
    requires Readable<I> && UnaryPredicate<P, ValueType<I>>
bool all_of(I f, I l, P p) {
    while (f != l) {
        if (!p(source(f))) return false;
        f = successor(f);
    }
    return true;
}
}
