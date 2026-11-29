// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires BidirectionalBifurcateCoordinate<T>
bool is_left_successor(T j) {
    // Precondition: $\func{has\_predecessor}(j)$
    T i = predecessor(j);
    return has_left_successor(i) && left_successor(i) == j;
}

void run() {}
