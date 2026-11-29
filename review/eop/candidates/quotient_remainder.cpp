// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename F>
    requires HomogeneousFunction<F> && (Arity<F> == 2) && ArchimedeanGroup<Domain<F>> && SameAs<Codomain<F>, pair<QuotientType<Domain<F>>,
                            Domain<F>>>
pair<QuotientType<Domain<F>>, Domain<F>>
quotient_remainder(Domain<F> a, Domain<F> b, F quo_rem) {
    // Precondition: $b \neq 0$
    typedef Domain<F> T;
    pair<QuotientType<T>, T> q_r;
    if (a < T(0)) {
        if (b < T(0)) {
            q_r = quo_rem(-a, -b); q_r.m1 = -q_r.m1;
        } else {
            q_r = quo_rem(-a,  b);
            if (q_r.m1 != T(0)) {
                q_r.m1 = b - q_r.m1; q_r.m0 = successor(q_r.m0);
            }
            q_r.m0 = -q_r.m0;
        }
    } else {
        if (b < T(0)) {
            q_r = quo_rem( a, -b);
            if (q_r.m1 != T(0)) {
                q_r.m1 = b + q_r.m1; q_r.m0 = successor(q_r.m0);
            }
            q_r.m0 = -q_r.m0;
        }
        else
            q_r = quo_rem( a,  b);
    }
    return q_r;
}

void run() {}
