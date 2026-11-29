// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_4_ab(Domain<R> const& a,
                               Domain<R> const& b,
                               Domain<R> const& c,
                               Domain<R> const& d, R r) {
    if (r(d, c)) return select_1_4_ab_cd(a, b, d, c, r);
    return              select_1_4_ab_cd(a, b, c, d, r);
}

template<int ia, int ib, int ic, int id, typename R>
    requires Relation<R>
Domain<R> const& select_1_4_ab(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c,
                            Domain<R> const& d, R r) {
    compare_strict_or_reflexive<(ic < id), R> cmp;
    if (cmp(d, c, r)) return
        select_1_4_ab_cd<ia,ib,id,ic>(a, b, d, c, r);
    return
        select_1_4_ab_cd<ia,ib,ic,id>(a, b, c, d, r);
}

void run() {}
