// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op, typename F>
    requires Iterator<I> && BinaryOperation<Op> && UnaryFunction<F> && SameAs<I, Domain<F>> && SameAs<Codomain<F>, Domain<Op>>
Domain<Op> reduce_nonzeroes(I f, I l,
                            Op op, F fun, Domain<Op> const& z) {
    // Precondition: $\property{bounded\_range}(f, l)$
    // Precondition: $\property{partially\_associative}(op)$
    // Precondition: $(\forall x \in [f, l))\,fun(x)$ is defined
    Domain<Op> x;
    do {
        if (f == l) return z;
        x = fun(f);
        f = successor(f);
    } while (x == z);
    while (f != l) {
        Domain<Op> y = fun(f);
        if (y != z) x = op(x, y);
        f = successor(f);
    }
    return x;
}

template<typename I, typename Op>
    requires ReadableIterator<I> && BinaryOperation<Op> && SameAs<ValueType<I>, Domain<Op>>
Domain<Op> reduce_nonzeroes(I f, I l,
                            Op op, Domain<Op> const& z)
    pre(readable_bounded_range(f, l)) {
    // Precondition: $\property{partially\_associative}(op)$
    Domain<Op> x;
    do {
        if (f == l) return z;
        x = source(f);
        f = successor(f);
    } while (x == z);
    while (f != l) {
        Domain<Op> y = source(f);
        if (y != z) x = op(x, y);
        f = successor(f);
    }
    return x;
}

void run() {}
