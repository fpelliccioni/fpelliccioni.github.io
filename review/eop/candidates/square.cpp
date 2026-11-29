// Copyright (c) 2009 Alexander Stepanov and Paul McJones

int square(int n) { return n * n; }

template<typename Op>
    requires BinaryOperation<Op>
Domain<Op> square(Domain<Op> const& x, Op op) {
    return op(x, x);
}

void run() {}
