// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Mutable<I> && ForwardIterator<I> && BinaryOperation<Op> && SameAs<ValueType<I>, Domain<Op>>
Domain<Op> add_to_counter(I f, I l, Op op, Domain<Op> x,
                          Domain<Op> const& z) {
    if (x == z) return z;
    while (f != l) {
        if (source(f) == z) {
            sink(f) = x;
            return z;
        }
        x = op(source(f), x);
        sink(f) = z;
        f = successor(f);
    }
    return x;
}

void run() {}
