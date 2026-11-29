// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1>
    requires Mutable<I0> && Mutable<I1> && SameAs<ValueType<I0>, ValueType<I1>>
void exchange_values(I0 x, I1 y) {
    // Precondition: $\func{deref}(x)$ and $\func{deref}(y)$ are defined
    ValueType<I0> t = source(x);
            sink(x) = source(y);
            sink(y) = t;
}

void run() {}
