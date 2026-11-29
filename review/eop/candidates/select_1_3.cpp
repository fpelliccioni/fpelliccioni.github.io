// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_1_3(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c, R r) {
    if (r(b, a)) return select_1_3_ab(b, a, c, r);
    return              select_1_3_ab(a, b, c, r);
}

void run() {}
