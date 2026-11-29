// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T, typename P>
    requires Regular<T> && UnaryPredicate<P, T>
void partition(slist<T>& x, slist<T>& y, P p) {
    typedef IteratorType<slist<T>> I;
    pair< pair<I, I>, pair<I, I> > pp =
        partition_linked(begin(x), end(x), p, forward_linker<I>());
    x.first = pp.m0.m0;
    if (pp.m0.m0 != end(x))
        forward_linker<I>()(pp.m0.m1, end(x));
    if (pp.m1.m0 != end(x)) {
        forward_linker<I>()(pp.m1.m1, begin(y));
        y.first = pp.m1.m0;
    }
}

template<typename T, typename P>
    requires Regular<T> && UnaryPredicate<P, T>
void partition(list<T>& x, list<T>& y, P p) {
    typedef IteratorType<list<T>> I;
    bidirectional_linker<I> set_link;
    pair< pair<I, I>, pair<I, I> > pp =
        partition_linked(begin(x), end(x), p, set_link);
    set_link(pp.m0.m1, x.dummy);
    set_link(x.dummy, pp.m0.m0);
    if (pp.m1.m0 != end(x)) {
        set_link(pp.m1.m1, begin(y));
        set_link(y.dummy, pp.m1.m0);
    }
}

void run() {}
