// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op, typename F>
    requires Iterator<I> && BinaryOperation<Op> && UnaryFunction<F> && SameAs<I, Domain<F>> && SameAs<Codomain<F>, Domain<Op>>
Domain<Op> reduce_nonempty(I f, I l, Op op, F fun) {
    // Precondition: $\property{bounded\_range}(f, l) \wedge f \neq l$
    // Precondition: $\property{partially\_associative}(op)$
    // Precondition: $(\forall x \in [f, l))\,fun(x)$ is defined
    Domain<Op> r = fun(f);
    f = successor(f);
    while (f != l) {
        r = op(r, fun(f));
        f = successor(f);
    }
    return r;
}

template<typename I, typename Op>
    requires Readable<I> && Iterator<I> && BinaryOperation<Op> && SameAs<ValueType<I>, Domain<Op>>
Domain<Op> reduce_nonempty(I f, I l, Op op)
    pre(readable_bounded_range(f, l) && f != l) {
    // Precondition: $\property{partially\_associative}(op)$
    Domain<Op> r = source(f);
    f = successor(f);
    while (f != l) {
        r = op(r, source(f));
        f = successor(f);
    }
    return r;
}

void run() {}
