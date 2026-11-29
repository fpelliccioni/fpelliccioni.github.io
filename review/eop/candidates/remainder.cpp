// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename Op>
    requires BinaryOperation<Op> && ArchimedeanGroup<Domain<Op>>
Domain<Op> remainder(Domain<Op> a, Domain<Op> b, Op rem) {
    // Precondition: $b \neq 0$
    typedef Domain<Op> T;
    T r;
    if (a < T(0))
        if (b < T(0)) {
            r = -rem(-a, -b);
        } else {
            r =  rem(-a,  b); if (r != T(0)) r = b - r;
        }
    else
        if (b < T(0)) {
            r =  rem(a, -b);  if (r != T(0)) r = b + r;
        } else {
            r =  rem(a,  b);
        }
    return r;
}

void run() {}
