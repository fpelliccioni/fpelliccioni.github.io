// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && ForwardIterator<I>
void reverse_n_with_temporary_buffer(I f, DistanceType<I> n) {
    // Precondition: $\property{mutable\_counted\_range}(f, n)$
    temporary_buffer<ValueType<I>> b(n);
    reverse_n_adaptive(f, n, begin(b), size(b));
}

void run() {}
