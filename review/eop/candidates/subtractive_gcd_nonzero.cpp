template<typename T>
    requires ArchimedeanMonoid<T>
T subtractive_gcd_nonzero(T a, T b) {
    // Precondition: $a > 0 \wedge b > 0$
    while (true) {
        if (b < a)      a = a - b;
        else if (a < b) b = b - a;
        else            return a;
    }
}

void run() {}
