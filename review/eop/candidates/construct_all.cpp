// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename I>
    requires Writeable<I> && ForwardIterator<I>
void construct_all(I f, I l) {
    // Precondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{refers to raw memory, not an object}$
    // Postcondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a default-constructed state}$
    // We assume if an iterator is writeable, its value can be constructed
    construct_all(f, l, NeedsConstruction(ValueType<I>)());
}

template<typename I>
    requires Writeable<I> && ForwardIterator<I>
void construct_all(I f, I l, true_type) {
    // Precondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{refers to raw memory, not an object}$
    // Postcondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
    // We assume if an iterator is writeable, its value can be constructed
    while (f != l) {
        construct(sink(f));
        f = successor(f);
    }
}

template<typename I>
    requires Writeable<I> && ForwardIterator<I> && SameAs<NeedsConstruction(ValueType<I>), false_type>
void construct_all(I /*f*/, I /*l*/, false_type) {
    // Precondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
    // Postcondition:
    // $(\forall i \in [f, l)) \func{sink}(i) \text{is in a partially-formed state}$
}

void run() {}
