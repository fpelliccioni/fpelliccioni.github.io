// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& median_5(Domain<R> const& a,
                          Domain<R> const& b,
                          Domain<R> const& c,
                          Domain<R> const& d,
                          Domain<R> const& e, R r) {
    return select_2_5<0,1,2,3,4>(a, b, c, d, e, r);
}

void run() {}
