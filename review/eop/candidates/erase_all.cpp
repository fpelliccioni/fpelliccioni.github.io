// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void erase_all(slist<T>& x) {
    while (!empty(x)) x.first = erase_first(begin(x));
}

template<typename T>
    requires Regular<T>
void erase_all(list<T>& x) {
    while (!empty(x)) erase(predecessor(end(x)));
}

template<typename T>
    requires Regular<T>
void erase_all(array<T>& x) {
    while (!empty(x)) erase(back< array<T> >(x));
}

void run() {}
