// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T, typename R>
    requires Regular<T> && Regular<R> && SameAs<Domain<R>, T>
void merge(slist<T>& x, slist<T>& y, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    typedef IteratorType<slist<T>> I;
    if (empty(y)) return;
    if (empty(x)) { swap(x, y); return; }
    x.first = merge_linked_nonempty(
                  begin(x), end(x), begin(y), end(y),
                  r, forward_linker<I>()).m0;
    y.first = end(y); // former nodes of y now belong to x
}

template<typename T, typename R>
    requires Regular<T> && Regular<R> && SameAs<Domain<R>, T>
void merge(list<T>& x, list<T>& y, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    typedef IteratorType<list<T>> I;
    bidirectional_linker<I> set_link;
    if (empty(y)) return;
    if (empty(x)) { swap(x, y); return; }
    pair<I, I> p = merge_linked_nonempty(
                  begin(x), end(x), begin(y), end(y),
                  r, set_link);
    set_link(x.dummy, p.m0);
    set_link(find_last(p.m0, p.m1), x.dummy);
    set_link(y.dummy, y.dummy); // former nodes of y now belong to x
}

void run() {}
