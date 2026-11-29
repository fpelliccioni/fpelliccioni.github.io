// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
I potential_partition_point(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    return count_if_not(f, l, p, f);
}

void run() {}
