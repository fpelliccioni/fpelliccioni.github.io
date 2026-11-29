// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F, typename N>
    requires Transformation<F> && Integer<N>
Domain<F> power_unary(Domain<F> x, N n, F f) {
    // Precondition:
    // $n \geq 0 \wedge (\forall i \in N)\,0 < i \leq n \Rightarrow f^i(x)$ is defined
    while (n != N(0)) {
        n = n - N(1);
        x = f(x);
    }
    return x;
}

void run() {}
