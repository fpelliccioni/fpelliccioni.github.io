// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename P>
    requires InsertPosition<P>
insert_iterator<P> successor(insert_iterator<P> const& x) {
    return x;
}

template<typename T>
    requires Regular<T>
slist_iterator<T> successor(slist_iterator<T> const& i) {
    return slist_iterator<T>(source(i.p).forward_link);
}

template<typename T>
    requires Regular<T>
list_iterator<T> successor(list_iterator<T> const& i) {
    return list_iterator<T>(source(i.p).forward_link);
}

template<typename I>
    requires Iterator<I>
underlying_iterator<I> successor(underlying_iterator<I> const& x) {
  return successor(x.i);
}

void run() {}
