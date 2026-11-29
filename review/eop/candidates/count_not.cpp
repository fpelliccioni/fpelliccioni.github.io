// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename J>
    requires Readable<I> && Iterator<I> && Iterator<J>
J count_not(I f, I l, ValueType<I> const& x, J j)
    pre(readable_bounded_range(f, l)) {
    while (f != l) {
        if (source(f) != x) j = successor(j);
        f = successor(f);
    }
    return j;
}

template<typename I>
    requires Readable<I> && Iterator<I>
DistanceType<I> count_not(I f, I l, ValueType<I> const& x)
    pre(readable_bounded_range(f, l)) {
  return count_not(f, l, x, DistanceType<I>(0));
}

void run() {}
