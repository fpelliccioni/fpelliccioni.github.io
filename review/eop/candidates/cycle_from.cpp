// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename F>
    requires Mutable<I> && Transformation<F> && SameAs<I, Domain<F>>
void cycle_from(I i, F f) {
    // Precondition: The orbit of $i$ under $f$ is circular
    // Precondition: $(\forall n \in \mathbb{N})\,\func{deref}(f^n(i))$ is defined
    ValueType<I> tmp = source(i);
    I j = i;
    I k = f(i);
    while (k != i) {
        sink(j) = source(k);
        j = k;
        k = f(k);
    }
    sink(j) = tmp;
}

void run() {}
