// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename P>
    requires InsertPosition<P>
insert_iterator<P>& sink(insert_iterator<P>& i) {
    return i;
}

template<typename T>
    requires Regular<T>
T& sink(slist_iterator<T> i) {
    return sink(i.p).value;
}

template<typename T>
    requires Regular<T>
T& sink(list_iterator<T> i) {
    return sink(i.p).value;
}

template<typename T>
    requires Regular<T>
T& sink(stree_coordinate<T> c) {
    return sink(c.ptr).value;
}

template<typename T>
    requires Regular<T>
T& sink(tree_coordinate<T> c) {
    return sink(c.ptr).value;
}

template<typename I>
    requires Iterator<I>
UnderlyingType<ValueType<I>>& sink(underlying_iterator<I>& x) {
  return underlying_ref(sink(x.i));
}

void run() {}
