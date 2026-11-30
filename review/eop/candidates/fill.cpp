template <Writable I>
    requires Iterator<I>
I fill(I f, I l, ValueType<I> const& x) {
    while (f != l) fill_step(f, x);
    return f;
}
