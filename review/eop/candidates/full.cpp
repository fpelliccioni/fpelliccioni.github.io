template<typename T>
    requires Regular<T>
bool full(array<T> const& x) {
    return end(x) == end_of_storage(x);
}

void run() {}
