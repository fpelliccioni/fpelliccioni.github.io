// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires ForwardIterator<I>
I find_last(I f, I l) {
    // Precondition: $\property{bounded\_range}(f, l) \wedge f \neq l$
    I t;
    do
        advance_tail(t, f);
    while (f != l);
    return t;
}

void run() {}
