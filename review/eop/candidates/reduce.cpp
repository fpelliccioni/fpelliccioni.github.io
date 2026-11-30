template <Iterator I, BinaryOperation Op, UnaryFunction F>
    requires SameAs<I, Domain<F>> && SameAs<Codomain<F>, Domain<Op>>
Domain<Op> reduce(I f, I l, Op op, F fun, Domain<Op> const& z) {
    // Precondition: $\property{bounded\_range}(f, l)$
    // Precondition: $\property{partially\_associative}(op)$
    // Precondition: $(\forall x \in [f, l))\,fun(x)$ is defined
    if (f == l) return z;
    return reduce_nonempty(f, l, op, fun);
}

template <ReadableIterator I, BinaryOperation Op>
    requires SameAs<ValueType<I>, Domain<Op>>
Domain<Op> reduce(I f, I l, Op op, Domain<Op> const& z)
    pre(readable_bounded_range(f, l)) {
    // Precondition: $\property{partially\_associative}(op)$
    if (f == l) return z;
    return reduce_nonempty(f, l, op);
}

template <ReadableIterator I>
    requires AdditiveMonoid<ValueType<I>>
ValueType<I> reduce(I f, I l)
    pre(readable_bounded_range(f, l)) {
    using T = ValueType<I>;
    return reduce(f, l, plus<T>(), T(0));
}
