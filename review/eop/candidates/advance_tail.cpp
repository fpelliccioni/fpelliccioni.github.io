// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires ForwardIterator<I>
void advance_tail(I& t, I& f) {
    // Precondition: $\func{successor}(f)\text{ is defined}$
    t = f;
    f = successor(f);
}

void run() {}
