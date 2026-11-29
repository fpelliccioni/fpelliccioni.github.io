// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_2(Domain<R> const& a,
                            Domain<R> const& b, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    if (r(b, a)) return a;
    return b;
}

template<int ia, int ib, typename R>
    requires Relation<R>
Domain<R> const& select_1_2(Domain<R> const& a,
                            Domain<R> const& b, R r) {
    compare_strict_or_reflexive<(ia < ib), R> cmp;
    if (cmp(b, a, r)) return a;
    return b;
}

void run() {}
