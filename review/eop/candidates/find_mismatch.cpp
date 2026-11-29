// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1, typename R>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && Relation<R, ValueType<I0>> && SameAs<ValueType<I0>, ValueType<I1>>
pair<I0, I1> find_mismatch(I0 f0, I0 l0, I1 f1, I1 l1, R r)
    pre(readable_bounded_range(f0, l0))
    pre(readable_bounded_range(f1, l1)) {
    while (f0 != l0 && f1 != l1 && r(source(f0), source(f1))) {
        f0 = successor(f0);
        f1 = successor(f1);
    }
    return pair<I0, I1>(f0, f1);
}

void run() {}
