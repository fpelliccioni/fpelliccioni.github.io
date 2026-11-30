template <Regular T>
void erase_after(slist_iterator<T> i) {
    set_successor(i, erase_first(successor(i)));
}

template <Regular T, typename U>
    requires Destroyable<T, U>
void erase_after(slist_iterator<T> i, U& u) {
    set_successor(i, erase_first(successor(i), u));
}
