// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires ArchimedeanMonoid<T>
T remainder_nonnegative_fibonacci(T a, T b)
    pre(a >= 0 && b > 0) {
    if (a < b) return a;
    T c = b;
    do {
        T tmp = c;
        c = b + c;
        b = tmp;
    } while (a >= c);
    do {
        if (a >= b) a = a - b;
        T tmp = c - b;
        c = b;
        b = tmp;
    } while (b < c);
    return a;
}

void run() {}
