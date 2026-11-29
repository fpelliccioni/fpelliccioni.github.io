// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
bool full(array<T> const& x) {
    return end(x) == end_of_storage(x);
}

void run() {}
