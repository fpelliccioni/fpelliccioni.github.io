// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename R>
    requires Readable<I> && Iterator<I> && Relation<R, ValueType<I>>
bool increasing_range(I f, I l, R r) {
    // Precondition:
    // $\func{readable\_bounded\_range}(f, l) \wedge \func{weak\_ordering}(r)$
    return relation_preserving(
        f, l,
        complement_of_converse<R>(r));
}

void run() {}
