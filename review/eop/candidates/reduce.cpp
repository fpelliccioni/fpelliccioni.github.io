// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op, typename F>
    requires Iterator<I> && BinaryOperation<Op> && UnaryFunction<F> && SameAs<I, Domain<F>> && SameAs<Codomain<F>, Domain<Op>>
Domain<Op> reduce(I f, I l, Op op, F fun, Domain<Op> const& z) {
    // Precondition: $\property{bounded\_range}(f, l)$
    // Precondition: $\property{partially\_associative}(op)$
    // Precondition: $(\forall x \in [f, l))\,fun(x)$ is defined
    if (f == l) return z;
    return reduce_nonempty(f, l, op, fun);
}

template<typename I, typename Op>
    requires ReadableIterator<I> && BinaryOperation<Op> && SameAs<ValueType<I>, Domain<Op>>
Domain<Op> reduce(I f, I l, Op op, Domain<Op> const& z)
    pre(readable_bounded_range(f, l)) {
    // Precondition: $\property{partially\_associative}(op)$
    if (f == l) return z;
    return reduce_nonempty(f, l, op);
}

template<typename I>
    requires Readable<I> && Iterator<I> && AdditiveMonoid<ValueType<I>>
ValueType<I> reduce(I f, I l)
    pre(readable_bounded_range(f, l)) {
    typedef ValueType<I> T;
    return reduce(f, l, plus<T>(), T(0));
}

void run() {}
