int square(int n) { return n * n; }

template <BinaryOperation Op>
Domain<Op> square(Domain<Op> const& x, Op op) {
    return op(x, x);
}
