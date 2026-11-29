// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<int ia, int ib, int ic, int id, int ie, typename R>
    requires Relation<R>
Domain<R> const& select_2_5(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c,
                            Domain<R> const& d,
                            Domain<R> const& e, R r) {
    compare_strict_or_reflexive<(ia < ib), R> cmp;
    if (cmp(b, a, r)) return
        select_2_5_ab<ib,ia,ic,id,ie>(b, a, c, d, e, r);
    return
        select_2_5_ab<ia,ib,ic,id,ie>(a, b, c, d, e, r);
}

void run() {}
