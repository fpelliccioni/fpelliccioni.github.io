template <Regular T>
pointer(T) begin(temporary_buffer<T>& b) {
    return b.p;
}

template <int k, Regular T>
pointer(T) begin(array_k<k, T>& x) {
    return addressof(x.a[0]);
}

template <int k, Regular T>
const pointer(T) begin(array_k<k, T> const& x) {
    return addressof(x.a[0]);
}

template <ReadableIterator I>
I begin(bounded_range<I> const& x) { return x.f; }

template <ReadableIterator I>
I begin(counted_range<I> const& x) { return x.f; }

template <DynamicSequence S>
IteratorType<S> begin(before<S>& p) {
    return begin(base(p));
}

template <DynamicSequence S>
IteratorType<S> begin(after<S>& p) {
    return begin(base(p));
}

template <DynamicSequence S>
IteratorType<S> begin(front<S>& p) {
    return begin(base(p));
}

template <DynamicSequence S>
IteratorType<S> begin(back<S>& p) {
    return begin(base(p));
}

template <DynamicSequence S>
IteratorType<S> begin(at<S>& p) {
    return begin(base(p));
}

template <Regular T>
IteratorType<slist<T>> begin(slist<T> const& x) {
    return x.first;
}

template <Regular T>
IteratorType<list<T>> begin(list<T> const& x) {
    return successor(x.dummy);
}

template <Regular T>
stree_coordinate<T> begin(stree<T> const& x) { return x.root; }

template <Regular T>
tree_coordinate<T> begin(tree<T> const& x) {
    return x.root;
}

template <Regular T>
IteratorType<array<T>> begin(array<T> const& x) {
    using P = pointer(array_prefix<T>);
    using I = IteratorType<array<T>>;
    if (x.p == P(0)) return I(0);
    return I(addressof(source(x.p).a));
}
