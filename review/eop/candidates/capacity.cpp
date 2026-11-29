// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
DistanceType<IteratorType<array<T>>> capacity(array<T> const& x) {
    return end_of_storage(x) - begin(x);
}

void run() {}
