// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires CancellableMonoid<T>
T slow_remainder(T a, T b)
    pre(a >= 0 && b > 0) {
    while (b <= a) a = a - b;
    return a;
}

void run() {}
