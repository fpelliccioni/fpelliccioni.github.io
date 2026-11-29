// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename P, typename W>
    requires InsertPosition<P> && Linearizable<W>
P insert_range(P p, W const& w) {
    return copy(begin(w), end(w), insert_iterator<P>(p)).p;
}

template<typename P, typename I>
    requires InsertPosition<P> && Readable<I> && Iterator<I>
pair<P, I> insert_range(P p, counted_range<I> w) {
    pair< I, insert_iterator<P> > io =
        copy_n(begin(w), size(w), insert_iterator<P>(p));
    return pair<P, I>(io.m1.p, io.m0);
}

template<typename T, typename W>
    requires Regular<T> && Linearizable<W> && Constructible<T, ValueType<W>>
before< array<T> > insert_range(before< array<T> > p, W const& w) {
    typedef IteratorType<array<T>> I;
    DistanceType<I> o_f = current(p) - begin(p);
    DistanceType<I> o_m = size(p);
    insert_range(back< array<T> >(base(p)), w);
    return before< array<T> >(base(p), rotate(begin(p) + o_f, begin(p) + o_m, end(p)));
}

void run() {}
