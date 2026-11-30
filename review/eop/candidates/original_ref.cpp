template <Regular T>
T& original_ref(UnderlyingType<T>& x) {
    return reinterpret_cast<T&>(x);
}

template <Regular T>
T const& original_ref(UnderlyingType<T> const& x) {
    return reinterpret_cast<const T&>(x);
}
