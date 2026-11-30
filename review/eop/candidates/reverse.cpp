template<typename T>
    requires Regular<T>
void reverse(slist<T>& x) {
    using I = IteratorType<slist<T>>;
    x.first = reverse_append(begin(x), end(x), end(x), forward_linker<I>());
}

template<typename T>
    requires Regular<T>
void reverse(list<T>& x) {
    using I = IteratorType<list<T>>;
    I i = reverse_append(begin(x), end(x), end(x), bidirectional_linker<I>());
    set_link_bidirectional(x.dummy, i);
}
