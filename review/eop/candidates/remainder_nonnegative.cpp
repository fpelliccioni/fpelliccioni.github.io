// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    return remainder_recursive(a, b);
}

void run() {}
