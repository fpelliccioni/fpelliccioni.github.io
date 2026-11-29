// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Mutable<I> && RandomAccessIterator<I>
I rotate_random_access_nontrivial(I f, I m, I l) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    k_rotate_from_permutation_random_access<I> p(f, m, l);
    return rotate_cycles(f, m, l, p);
}

void run() {}
