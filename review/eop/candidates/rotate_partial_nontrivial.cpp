// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && ForwardIterator<I>
I rotate_partial_nontrivial(I f, I m, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    return swap_ranges(m, l, f);
}

void run() {}
