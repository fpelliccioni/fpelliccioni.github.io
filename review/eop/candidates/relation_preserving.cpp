// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Readable<I> && Iterator<I> && Relation<R, ValueType<I>>
bool relation_preserving(I f, I l, R r)
    pre(readable_bounded_range(f, l)) {
    return l == find_adjacent_mismatch(f, l, r);
}

void run() {}
