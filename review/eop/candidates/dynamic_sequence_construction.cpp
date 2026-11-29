// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename S, typename W>
    requires DynamicSequence<S> && Linearizable<W>
void dynamic_sequence_construction(S& s, W const& w) {
    construct(s);
    S tmp;
    insert_range(after<S>(tmp, end(tmp)), w);
    swap(s, tmp);
}

void run() {}
