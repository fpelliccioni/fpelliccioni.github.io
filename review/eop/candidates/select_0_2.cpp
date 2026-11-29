// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_0_2(Domain<R> const& a,
                            Domain<R> const& b, R r) {
    // Precondition: $\func{weak\_ordering}(r)$
    if (r(b, a)) return b;
    return a;
}

template<int ia, int ib, typename R>
    requires Relation<R>
Domain<R> const& select_0_2(Domain<R> const& a,
                            Domain<R> const& b, R r) {
    compare_strict_or_reflexive<(ia < ib), R> cmp;
    if (cmp(b, a, r)) return b;
    return a;
}

void run() {}
