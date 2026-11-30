template <Iterator I>
void increment(I& x) {
    // Precondition: $\func{successor}(x)$ is defined
    x = successor(x);
}
