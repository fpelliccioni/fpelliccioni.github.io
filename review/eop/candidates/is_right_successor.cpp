// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires BidirectionalBifurcateCoordinate<T>
bool is_right_successor(T j) {
    // Precondition: $\func{has\_predecessor}(j)$
    T i = predecessor(j);
    return has_right_successor(i) && right_successor(i) == j;
}

void run() {}
