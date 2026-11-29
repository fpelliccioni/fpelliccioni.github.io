// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I, typename B>
    requires Mutable<I> && ForwardIterator<I> && Mutable<B> && ForwardIterator<B>
I rotate_with_buffer_nontrivial(I f, I m, I l, B f_b) {
    // Precondition: $\property{mutable\_bounded\_range}(f, l) \wedge f \prec m \prec l$
    // Precondition: $\property{mutable\_counted\_range}(f_b, l-f)$
    B l_b = copy(f, m, f_b);
    I m_prime = copy(m, l, f);
    copy(f_b, l_b, m_prime);
    return m_prime;
}

void run() {}
