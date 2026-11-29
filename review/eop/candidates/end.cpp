// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<int k, typename T>
    requires Regular<T>
pointer(T) end(array_k<k, T>& x) {
    return begin(x) + k;
}

template<int k, typename T>
    requires Regular<T>
const pointer(T) end(array_k<k, T> const& x) {
    return begin(x) + k;
}

template<typename I>
    requires Readable<I> && Iterator<I>
I end(bounded_range<I> const& x) { return x.l; }

template<typename I>
    requires Readable<I> && Iterator<I>
I end(counted_range<I> const& x) { return x.f + x.n; }

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> end(before<S>& p) {
    return end(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> end(after<S>& p) {
    return end(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> end(front<S>& p) {
    return end(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> end(back<S>& p) {
    return end(base(p));
}

template<typename S>
    requires DynamicSequence<S>
IteratorType<S> end(at<S>& p) {
    return end(base(p));
}

template<typename T>
    requires Regular<T>
IteratorType<slist<T>> end(slist<T> const&) {
    return slist_iterator<T>();
}

template<typename T>
    requires Regular<T>
IteratorType<list<T>> end(list<T> const& x) {
    return x.dummy;
}

template<typename T>
    requires Regular<T>
IteratorType<array<T>> end(array<T> const& x) {
    typedef pointer(array_prefix<T>) P;
    typedef IteratorType<array<T>> I;
    if (x.p == P(0)) return I(0);
    return I(source(x.p).m);
}

void run() {}
