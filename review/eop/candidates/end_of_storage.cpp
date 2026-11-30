template<typename T>
    requires Regular<T>
IteratorType<array<T>> end_of_storage(array<T> const& x) {
    using P = pointer(array_prefix<T>);
    using I = IteratorType<array<T>>;
    if (x.p == P(0)) return I(0);
    return I(source(x.p).l);
}
