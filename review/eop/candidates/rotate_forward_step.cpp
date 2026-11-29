// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && ForwardIterator<I>
void rotate_forward_step(I& f, I& m, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    I c = m;
    do {
        swap_step(f, c);
        if (f == m) m = c;
    } while (c != l);
}

void run() {}
