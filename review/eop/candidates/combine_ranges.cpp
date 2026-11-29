template<typename I>
    requires Mutable<I> && ForwardIterator<I>
lab::pair<I, I> combine_ranges(lab::pair<I, I> const& x,
                          lab::pair<I, I> const& y) {
    // Precondition: $\property{mutable\_bounded\_range}(x.m0, y.m0)$
    // Precondition: $x.m1 \in [x.m0, y.m0]$
    return lab::pair<I, I>(rotate(x.m0, x.m1, y.m0), y.m1);
}
