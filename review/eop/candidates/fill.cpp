// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Writable<I> && Iterator<I>
I fill(I f, I l, ValueType<I> const& x) {
    while (f != l) fill_step(f, x);
    return f;
}

void run() {}
