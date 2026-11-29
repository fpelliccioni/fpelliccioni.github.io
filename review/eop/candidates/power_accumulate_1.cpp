// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_accumulate_1(Domain<Op> r, Domain<Op> a, I n,
                              Op op) {
    // Precondition: $\func{associative}(op) \wedge n \geq 0$
    if (n == I(0)) return r;
    if (n == I(1)) return op(r, a);
    if (n % I(2) != I(0)) r = op(r, a);
    return power_accumulate_1(r, op(a, a), n / I(2), op);
}

void run() {}
