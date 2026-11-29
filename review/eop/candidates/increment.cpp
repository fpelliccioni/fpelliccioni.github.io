// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Iterator<I>
void increment(I& x) {
    // Precondition: $\func{successor}(x)$ is defined
    x = successor(x);
}

void run() {}
