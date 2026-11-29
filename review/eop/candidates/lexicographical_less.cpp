// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I0, typename I1>
    requires Readable<I0> && Iterator<I0> && Readable<I1> && Iterator<I1> && SameAs<ValueType<I0>, ValueType<I1>>
bool lexicographical_less(I0 f0, I0 l0, I1 f1, I1 l1) {
    return lexicographical_compare(f0, l0, f1, l1,
                                   less<ValueType<I0>>());
}

void run() {}
