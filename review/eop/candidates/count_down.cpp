// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename N>
    requires Integer<N>
bool count_down(N& n) {
    // Precondition: $n \geq 0$
    if (zero(n)) return false;
    n = predecessor(n);
    return true;
}

void run() {}
