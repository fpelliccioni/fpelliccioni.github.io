// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename P>
    requires Readable<I> && ForwardIterator<I> && UnaryPredicate<P, ValueType<I>>
I partition_point(I f, I l, P p) {
    // Precondition:
    // $\func{readable\_bounded\_range}(f, l) \wedge \func{partitioned}(f, l, p)$
    return partition_point_n(f, l - f, p);
}

void run() {}
