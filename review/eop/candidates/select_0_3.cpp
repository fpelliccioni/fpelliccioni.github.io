// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename R>
    requires Relation<R>
Domain<R> const& select_0_3(Domain<R> const& a,
                            Domain<R> const& b,
                            Domain<R> const& c, R r) {
    return select_0_2(select_0_2(a, b, r), c, r);
}

void run() {}
