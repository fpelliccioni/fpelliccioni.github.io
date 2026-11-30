template <Mutable I, Transformation F>
    requires SameAs<I, Domain<F>>
void cycle_to(I i, F f) {
    // Precondition: The orbit of $i$ under $f$ is circular
    // Precondition: $(\forall n \in \mathbb{N})\,\func{deref}(f^n(i))$ is defined
    I k = f(i);
    while (k != i) {
        exchange_values(i, k);
        k = f(k);
    }
}
