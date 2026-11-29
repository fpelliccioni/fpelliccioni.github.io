// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
pointer(T) begin(temporary_buffer<T>& b) {
    return b.p;
}

template<int k, typename T>
    requires Regular<T>
pointer(T) begin(array_k<k, T>& x) {
    return addressof(x.a[0]);
}

template<int k, typename T>
    requires Regular<T>
const pointer(T) begin(array_k<k, T> const& x) {
    return addressof(x.a[0]);
}

template<typename I>
    requires Readable<I> && Iterator<I>
I begin(bounded_range<I> const& x) { return x.f; }

template<typename I>
    requires Readable<I> && Iterator<I>
I begin(counted_range<I> const& x) { return x.f; }

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> begin(before<S>& p) {
    return begin(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> begin(after<S>& p) {
    return begin(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> begin(front<S>& p) {
    return begin(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> begin(back<S>& p) {
    return begin(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> begin(at<S>& p) {
    return begin(base(p));
}

template<typename T>
    requires Regular<T>
IteratorType<slist<T>> begin(slist<T> const& x) {
    return x.first;
}

template<typename T>
    requires Regular<T>
IteratorType<list<T>> begin(list<T> const& x) {
    return successor(x.dummy);
}

template<typename T>
    requires Regular<T>
stree_coordinate<T> begin(stree<T> const& x) { return x.root; }

template<typename T>
    requires Regular<T>
tree_coordinate<T> begin(tree<T> const& x) {
    return x.root;
}

template<typename T>
    requires Regular<T>
IteratorType<array<T>> begin(array<T> const& x) {
    typedef pointer(array_prefix<T>) P;
    typedef IteratorType<array<T>> I;
    if (x.p == P(0)) return I(0);
    return I(addressof(source(x.p).a));
}

void run() {}
