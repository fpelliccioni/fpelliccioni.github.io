template <InsertPosition P>
insert_iterator<P> successor(insert_iterator<P> const& x) {
    return x;
}

template <Regular T>
slist_iterator<T> successor(slist_iterator<T> const& i) {
    return slist_iterator<T>(source(i.p).forward_link);
}

template <Regular T>
list_iterator<T> successor(list_iterator<T> const& i) {
    return list_iterator<T>(source(i.p).forward_link);
}

template <Iterator I>
underlying_iterator<I> successor(underlying_iterator<I> const& x) {
  return successor(x.i);
}
