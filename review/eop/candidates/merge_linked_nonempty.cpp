// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename S, typename R>
    requires Readable<I> && ForwardLinker<S> && SameAs<I, IteratorType<S>> && Relation<R, ValueType<I>>
pair<I, I> merge_linked_nonempty(I f0, I l0, I f1, I l1,
                                 R r, S set_link) {
    // Precondition: $f0 \neq l0 \wedge f1 \neq l1$
    // Precondition: $\property{increasing\_range}(f0, l0, r)$
    // Precondition: $\property{increasing\_range}(f1, l1, r)$
    relation_source<I, I, R> rs(r);
    triple<I, I, I> t = combine_linked_nonempty(f0, l0, f1, l1,
                                                rs, set_link);
    set_link(find_last(t.m1, t.m2), l1);
    return pair<I, I>(t.m0, l1);
}

void run() {}
