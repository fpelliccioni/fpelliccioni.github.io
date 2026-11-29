// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
list_iterator<T> predecessor(list_iterator<T> const& i) {
    return list_iterator<T>(source(i.p).backward_link);
}

template<typename T>
    requires Regular<T>
tree_coordinate<T> predecessor(tree_coordinate<T> c) {
    return source(c.ptr).predecessor_link;
}

template<typename I>
    requires Iterator<I>
underlying_iterator<I> predecessor(underlying_iterator<I> const& x) {
  return predecessor(x.i);
}

void run() {}
