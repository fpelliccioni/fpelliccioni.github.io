template<typename I>
    requires Iterator<I>
void increment(I& x) {
    // Precondition: $\func{successor}(x)$ is defined
    x = successor(x);
}

void run() {}
