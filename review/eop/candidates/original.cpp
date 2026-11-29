template<typename I>
    requires Iterator<I>
I original(underlying_iterator<I> const& x) {
    return x.i;
}

void run() {}
