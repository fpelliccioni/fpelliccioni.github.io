// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void reverse(slist<T>& x) {
    typedef IteratorType<slist<T>> I;
    x.first = reverse_append(begin(x), end(x), end(x), forward_linker<I>());
}

template<typename T>
    requires Regular<T>
void reverse(list<T>& x) {
    typedef IteratorType<list<T>> I;
    I i = reverse_append(begin(x), end(x), end(x), bidirectional_linker<I>());
    set_link_bidirectional(x.dummy, i);
}

void run() {}
