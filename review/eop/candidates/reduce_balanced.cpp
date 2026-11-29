// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op, typename F>
    requires Iterator<I> && BinaryOperation<Op> && UnaryFunction<F> && SameAs<I, Domain<F>> && SameAs<Codomain<F>, Domain<Op>>
Domain<Op> reduce_balanced(I f, I l, Op op, F fun,
                           Domain<Op> const& z) {
    // Precondition: $\property{bounded\_range}(f, l) \wedge l - f < 2^{64}$
    // Precondition: $\property{partially\_associative}(op)$
    // Precondition: $(\forall x \in [f, l))\,fun(x)$ is defined
    counter_machine<Op> c(op, z);
    while (f != l) {
        c(fun(f));
        f = successor(f);
    }
    transpose_operation<Op> t_op(op);
    return reduce_nonzeroes(c.f, c.f + c.n, t_op, z);
}

template<typename I, typename Op>
    requires ReadableIterator<I> && BinaryOperation<Op> && SameAs<ValueType<I>, Domain<Op>>
Domain<Op> reduce_balanced(I f, I l, Op op, Domain<Op> const& z) {
    // Precondition: $\property{readable\_bounded\_range}(f, l) \wedge l-f < 2^{33}$
    // Precondition: $\property{partially\_associative}(op)$
    counter_machine<Op> c(op, z);
    while (f != l) {
        c(source(f));
        f = successor(f);
    }
    transpose_operation<Op> t_op(op);
    return reduce_nonzeroes(c.f, c.f + c.n, t_op, z);
}

void run() {}
