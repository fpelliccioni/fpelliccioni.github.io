// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<int ia, int ib, int ic, int id, int ie, typename R>
    requires Relation<R>
Domain<R> const& select_2_5_ab_cd(Domain<R> const& a,
                                  Domain<R> const& b,
                                  Domain<R> const& c,
                                  Domain<R> const& d,
                                  Domain<R> const& e, R r) {
    compare_strict_or_reflexive<(ia < ic), R> cmp;
    if (cmp(c, a, r)) return
        select_1_4_ab<ia,ib,id,ie>(a, b, d, e, r);
    return
        select_1_4_ab<ic,id,ib,ie>(c, d, b, e, r);
}

void run() {}
