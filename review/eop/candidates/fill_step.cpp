template<typename I>
    requires Writable<I> && Iterator<I>
void fill_step(I& f_o, ValueType<I> const& x) {
    sink(f_o) = x;
    f_o = successor(f_o);
}

void run() {}
