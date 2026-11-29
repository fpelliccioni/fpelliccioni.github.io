// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_accumulate_4(Domain<Op> r, Domain<Op> a, I n,
                              Op op) {
    // Precondition: $\func{associative}(op) \wedge n \geq 0$
    while (true) {
        if (n % I(2) != I(0)) {
            r = op(r, a);
            if (n == I(1)) return r;
        } else if (n == I(0)) return r;
        a = op(a, a);
        n = n / I(2);
    }
}

void run() {}
