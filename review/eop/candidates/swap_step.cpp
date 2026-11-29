// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1>
    requires Mutable<I0> && ForwardIterator<I0> && Mutable<I1> && ForwardIterator<I1> && SameAs<ValueType<I0>, ValueType<I1>>
void swap_step(I0& f0, I1& f1) {
    // Precondition: $\func{deref}(f_0)$ and $\func{deref}(f_1)$ are defined
    exchange_values(f0, f1);
    f0 = successor(f0);
    f1 = successor(f1);
}

void run() {}
