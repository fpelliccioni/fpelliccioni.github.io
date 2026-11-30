// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template <ReadableBidirectionalIterator I, UnaryPredicate<ValueType<I>> P>
I find_backward_if(I f, I l, P p)
    pre(readable_bounded_range(f, l)) {
    while (l != f && !p(source(predecessor(l))))
        l = predecessor(l);
    return l;
}
