// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_4_ab_cd(Domain<R> const& a,
                                  Domain<R> const& b,
                                  Domain<R> const& c,
                                  Domain<R> const& d, R r) {
    if (r(c, a)) return select_0_2(a, d, r);
    return              select_0_2(b, c, r);
}

template<int ia, int ib, int ic, int id, typename R>
    requires Relation<R>
Domain<R> const& select_1_4_ab_cd(Domain<R> const& a,
                                  Domain<R> const& b,
                                  Domain<R> const& c,
                                  Domain<R> const& d, R r) {
    compare_strict_or_reflexive<(ia < ic), R> cmp;
    if (cmp(c, a, r)) return
        select_0_2<ia,id>(a, d, r);
    return
        select_0_2<ib,ic>(b, c, r);
}

void run() {}
