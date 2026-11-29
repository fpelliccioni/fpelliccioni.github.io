// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
T const& source(slist_iterator<T> i) {
    return source(i.p).value;
}

template<typename T>
    requires Regular<T>
T const& source(list_iterator<T> i) {
    return source(i.p).value;
}

template<typename T>
    requires Regular<T>
T const& source(stree_coordinate<T> c) {
    return source(c.ptr).value;
}

template<typename T>
    requires Regular<T>
T const& source(tree_coordinate<T> c) {
    return source(c.ptr).value;
}

template<typename I>
    requires Iterator<I>
const UnderlyingType<ValueType<I>>& source(underlying_iterator<I> const& x) {
  return underlying_ref(source(x.i));
}

void run() {}
