// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Integer<I>
pair<I, I> fibonacci_matrix_multiply(pair<I, I> const& x,
                                     pair<I, I> const& y) {
    return pair<I, I>(
        x.m0 * (y.m1 + y.m0) + x.m1 * y.m0,
        x.m0 * y.m0 + x.m1 * y.m1);
}

void run() {}
