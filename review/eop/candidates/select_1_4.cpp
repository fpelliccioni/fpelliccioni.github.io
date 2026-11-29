// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_4(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c,
                            Domain<R> const& d, R r) {
    if (r(b, a)) return select_1_4_ab(b, a, c, d, r);
    return              select_1_4_ab(a, b, c, d, r);
}

template<int ia, int ib, int ic, int id, typename R>
    requires Relation<R>
Domain<R> const& select_1_4(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c,
                            Domain<R> const& d, R r) {
    compare_strict_or_reflexive<(ia < ib), R> cmp;
    if (cmp(b, a, r)) return
        select_1_4_ab<ib,ia,ic,id>(b, a, c, d, r);
    return
        select_1_4_ab<ia,ib,ic,id>(a, b, c, d, r);
}

void run() {}
