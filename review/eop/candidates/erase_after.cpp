// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void erase_after(slist_iterator<T> i) {
    set_successor(i, erase_first(successor(i)));
}

template<typename T, typename U>
    requires Regular<T> && Destroyable<T, U>
void erase_after(slist_iterator<T> i, U& u) {
    set_successor(i, erase_first(successor(i), u));
}

void run() {}
