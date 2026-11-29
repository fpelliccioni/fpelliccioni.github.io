// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Writeable<I> && ForwardIterator<I>
void destroy_all(I f, I l) {
    // Precondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
    // Postcondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{refers to raw memory, not an object}$
    // We assume if an iterator is writeable, its value can be destroyed
    destroy_all(f, l, NeedsDestruction(ValueType<I>)());
}

template<typename I>
    requires Writeable<I> && ForwardIterator<I>
void destroy_all(I f, I l, true_type) {
    // Precondition: $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
    // Postcondition: $(\forall i \in [f, l)) \func{sink}(i) \text{refers to raw memory, not an object}$
    // We assume if an iterator is writeable, its value can be destroyed
    while (f != l) {
        destroy(sink(f));
        f = successor(f);
    }
}

template<typename I>
    requires Writeable<I> && ForwardIterator<I> && SameAs<NeedsDestruction(ValueType<I>), false_type>
void destroy_all(I /*f*/, I /*l*/, false_type) {
    // Precondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
    // Postcondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
}

void run() {}
