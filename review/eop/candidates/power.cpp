// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power(Domain<Op> a, I n, Op op) {
    // Precondition: $\func{associative}(op) \wedge \func{positive}(n)$
    while (even(n)) {
        a = op(a, a);
        n = half_nonnegative(n);
    }
    n = half_nonnegative(n);
    if (zero(n)) return a;
    return power_accumulate_positive(a, op(a, a), n, op);
}

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power(Domain<Op> a, I n, Op op, Domain<Op> id) {
    // Precondition: $\func{associative}(op) \wedge \neg \func{negative}(n)$
    if (zero(n)) return id;
    return power(a, n, op);
}

void run() {}
