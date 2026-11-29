// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires TotallyOrdered<T>
T const& min(T const& a, T const& b) {
    return select_0_2(a, b, less<T>());
}

void run() {}
