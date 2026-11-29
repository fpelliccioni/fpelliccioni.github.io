template<typename I>
    requires Integer<I>
lab::pair<I, I> fibonacci_matrix_multiply(lab::pair<I, I> const& x,
                                     lab::pair<I, I> const& y) {
    return lab::pair<I, I>(
        x.m0 * (y.m1 + y.m0) + x.m1 * y.m0,
        x.m0 * y.m0 + x.m1 * y.m1);
}
