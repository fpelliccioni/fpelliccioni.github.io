// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template <ArchimedeanMonoid T>
T largest_doubling(T a, T b)
    pre(a >= b && b > 0) {
    while (b <= a - b) b = b + b;
    return b;
}
