template<typename T>
    requires Regular<T>
T& deref(slist_iterator<T> i) {
    return sink(i.p).value;
}

template<typename T>
    requires Regular<T>
T& deref(list_iterator<T> i) {
    return sink(i.p).value;
}

template<Iterator i>
UnderlyingType<ValueType<i>>& deref(underlying_iterator<i>& x) {
  return underlying_ref(deref(x.i));
}
