// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<int k, typename T>
    requires Regular<T>
bool empty(array_k<k, T> const&) // unused parameter name dropped to avoid warning
{
    return false;
}

template<typename W>
    requires Linearizeable<W>
bool empty(W const& x) {
    return begin(x) == end(x);
}

template<typename I>
    requires Readable<I> && Iterator<I>
bool empty(counted_range<I>& x) { return size(x) == 0; }

template<typename T>
    requires Regular<T>
bool empty(stree_coordinate<T> c) {
    typedef pointer(stree_node<T>) I;
    return c.ptr == I(0);
}

template<typename T>
    requires Regular<T>
bool empty(stree<T> const& x) { return empty(x.root); }

template<typename T>
    requires Regular<T>
bool empty(tree_coordinate<T> c) {
    return c.ptr == 0;
}

template<typename T>
    requires Regular<T>
bool empty(tree<T> const& x) {
    return empty(x.root);
}

void run() {}
