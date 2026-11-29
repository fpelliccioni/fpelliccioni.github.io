// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T largest_doubling(T a, T b)
    pre(a >= b && b > 0) {
    while (b <= a - b) b = b + b;
    return b;
}

void run() {
    auto const a = 91;
    auto const b = 61;
    auto const r = largest_doubling(a, b);
}
