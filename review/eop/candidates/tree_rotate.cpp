// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
     requires EmptyLinkedBifurcateCoordinate<C>
void tree_rotate(C& curr, C& prev) {
    // Precondition: $\neg \func{empty}(curr)$
    C tmp = left_successor(curr);
    set_left_successor(curr, right_successor(curr));
    set_right_successor(curr, prev);
    if (empty(tmp)) { prev = tmp; return; }
    prev = curr;
    curr = tmp;
}

void run() {}
