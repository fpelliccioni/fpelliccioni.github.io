// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_recursive(T a, T b)
    pre(a >= b && b > 0) {
    if (a - b >= b) {
        a = remainder_recursive(a, b + b);
        if (a < b) return a;
    }
    return a - b;
}

// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    return remainder_recursive(a, b);
}

void run() {
    auto const a = 137;
    auto const b = 12;
    auto const result = remainder_nonnegative(a, b);
}
