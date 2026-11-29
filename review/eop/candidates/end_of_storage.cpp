// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
IteratorType<array<T>> end_of_storage(array<T> const& x) {
    typedef pointer(array_prefix<T>) P;
    typedef IteratorType<array<T>> I;
    if (x.p == P(0)) return I(0);
    return I(source(x.p).l);
}

void run() {}
