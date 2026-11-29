// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void reserve(array<T>& x, DistanceType<IteratorType<array<T>>> n) {
    reserve_basic(reinterpret_cast<array<UnderlyingType<T>>&>(x), n);
}

void run() {}
