// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_accumulate_5(Domain<Op> r, Domain<Op> a, I n,
                              Op op) {
    // Precondition: $\func{associative}(op) \wedge n \geq 0$
    if (n == I(0)) return r;
    return power_accumulate_positive_0(r, a, n, op);
}

void run() {}
