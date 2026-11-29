// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires OrderedAdditiveGroup<T>
T abs(T const& a) {
    if (a < T(0)) return -a;
    else          return  a;
}

void run() {
    auto const result = abs(-(7));
}
