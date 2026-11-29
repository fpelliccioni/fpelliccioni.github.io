// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
UnderlyingType<T>& underlying_ref(T& x) {
    return reinterpret_cast<UnderlyingType<T>&>(x);
}

template<typename T>
    requires Regular<T>
UnderlyingType<T> const& underlying_ref(T const& x) {
    return reinterpret_cast<UnderlyingType<T>&>(const_cast<T&>(x));
}

void run() {}
