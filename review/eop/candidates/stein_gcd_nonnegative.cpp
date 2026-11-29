// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Integer<T>
T stein_gcd_nonnegative(T a, T b)
    pre(a >= 0 && b >= 0 && (a != 0 || b != 0)) {
    if (zero(a)) return b;
    if (zero(b)) return a;
    int d = 0;
    while (even(a) && even(b)) {
        a = half_nonnegative(a);
        b = half_nonnegative(b);
        d = d + 1;
    }
    while (even(a)) a = half_nonnegative(a);
    while (even(b)) b = half_nonnegative(b);
    while (true)
        if (a < b) {
            b = b - a;
            do { b = half_nonnegative(b); } while (even(b));
        } else if (b < a) {
            a = a - b;
            do { a = half_nonnegative(a); } while (even(a));
        } else return binary_scale_up_nonnegative(a, d);
}

void run() {}
