// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Integer<I>
I fibonacci(I n) {
    // Precondition: $n \geq 0$
    if (n == I(0)) return I(0);
    return power(pair<I, I>(I(1), I(0)),
                 n,
                 fibonacci_matrix_multiply<I>).m0;
}

void run() {}
