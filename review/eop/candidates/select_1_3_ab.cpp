// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_3_ab(Domain<R> const& a,
                               Domain<R> const& b,
                               Domain<R> const& c, R r) {
    if (!r(c, b)) return b;     // $a$, $b$, $c$ are sorted
    return select_1_2(a, c, r); // $b$ is not the median
}

void run() {}
