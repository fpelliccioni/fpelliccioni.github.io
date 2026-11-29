// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Writable<I> && Iterator<I>
I fill_n(I f, DistanceType<I> n, ValueType<I> const& x) {
    while (count_down(n)) fill_step(f, x);
    return f;
}

void run() {}
