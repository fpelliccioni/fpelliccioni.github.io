template<typename T>
    requires Regular<T>
void swap_basic(T& x, T& y) {
    T tmp = x;
    x = y;
    y = tmp;
}

void run() {}
