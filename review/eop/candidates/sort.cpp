// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T, typename R>
    requires Regular<T> && Relation<R, T>
void sort(slist<T>& x, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    typedef IteratorType<slist<T>> I;
    pair<I, I> p = sort_linked_nonempty_n(begin(x), size(x), r, forward_linker<I>());
    x.first = p.m0;
}

template<typename T, typename R>
    requires Regular<T> && Relation<R, T>
void sort(list<T>& x, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    typedef IteratorType<list<T>> I;
    pair<I, I> p = sort_linked_nonempty_n(begin(x), size(x), r, forward_linker<I>());
    // See the end of section 8.3 of Elements of Programming
    // for the explanation of this relinking code:
    bidirectional_linker<I>()(x.dummy, p.m0);
    I f = p.m0;
    while (f != p.m1) {
        backward_linker<I>()(f, successor(f));
        f = successor(f);
    }
}

template<typename T, typename R>
    requires Regular<T> && Relation<R, T>
void sort(array<T>& x, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    advanced_sort_n(begin(x), size(x), r);
}

void run() {}
