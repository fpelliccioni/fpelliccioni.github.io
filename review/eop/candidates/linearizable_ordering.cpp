// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename W>
    requires Linearizable<W>
bool linearizable_ordering(W const& x, W const& y) {
    return lexicographical_less(begin(x), end(x), begin(y), end(y));
}

void run() {}
