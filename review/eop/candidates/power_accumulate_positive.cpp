// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename Op>
    requires Integer<I> && BinaryOperation<Op>
Domain<Op> power_accumulate_positive(Domain<Op> r,
                                     Domain<Op> a, I n,
                                     Op op) {
    // Precondition: $\func{associative}(op) \wedge \func{positive}(n)$
    while (true) {
      if (odd(n)) {
          r = op(r, a);
          if (one(n)) return r;
      }
      a = op(a, a);
      n = half_nonnegative(n);
    }
}

void run() {}
