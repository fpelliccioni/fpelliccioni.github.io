// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_left_associated(Domain<Op> a, I n, Op op) {
    // Precondition: $n > 0$
    if (n == I(1)) return a;
    return op(power_left_associated(a, n - I(1), op), a);
}

void run() {}
