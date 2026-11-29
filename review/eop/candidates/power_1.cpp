// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_1(Domain<Op> a, I n, Op op) {
    // Precondition: $\func{associative}(op) \wedge n > 0$
    if (n == I(1)) return a;
    Domain<Op> r = power_1(op(a, a), n / I(2), op);
    if (n % I(2) != I(0)) r = op(r, a);
    return r;
}

void run() {}
