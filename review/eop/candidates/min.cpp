template<typename T>
    requires TotallyOrdered<T>
T const& min(T const& a, T const& b) {
    return select_0_2(a, b, less<T>());
}

void run() {}
