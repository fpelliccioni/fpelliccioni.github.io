// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
T& original_ref(UnderlyingType<T>& x) {
    return reinterpret_cast<T&>(x);
}

template<typename T>
    requires Regular<T>
T const& original_ref(UnderlyingType<T> const& x) {
    return reinterpret_cast<const T&>(x);
}

void run() {}
