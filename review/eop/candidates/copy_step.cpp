// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename O>
    requires Readable<I> && Iterator<I> && Writable<O> && Iterator<O> && SameAs<ValueType<I>, ValueType<O>>
void copy_step(I& f_i, O& f_o) {
    // Precondition: $\func{source}(f_i)$ and $\func{sink}(f_o)$ are defined
    sink(f_o) = source(f_i);
    f_i = successor(f_i);
    f_o = successor(f_o);
}

void run() {}
