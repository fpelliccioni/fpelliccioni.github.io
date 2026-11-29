// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative_with_largest_doubling(T a, T b) {
    // Precondition: $a \geq T(0) \wedge b > T(0)$
    while (b <= a)
        a = a - largest_doubling(a, b);
    return a;
}

void run() {}
