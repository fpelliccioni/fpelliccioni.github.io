// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && ForwardIterator<I>
pair<I, I> combine_ranges(pair<I, I> const& x,
                          pair<I, I> const& y) {
    // Precondition: $\property{mutable\_bounded\_range}(x.m0, y.m0)$
    // Precondition: $x.m1 \in [x.m0, y.m0]$
    return pair<I, I>(rotate(x.m0, x.m1, y.m0), y.m1);
}

void run() {}
