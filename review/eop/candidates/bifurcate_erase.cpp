// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C, typename ND>
    requires BifurcateCoordinate<C> && TreeNodeDeleter<ND>
void bifurcate_erase(C c, ND node_delete) {
    if (empty(c)) return;
    C stack = C(0); // chained through left_successor
    while (true) {
        C left = left_successor(c);
        C right = right_successor(c);
        if (!empty(left)) {
            if (!empty(right)) {
                set_left_successor(c, stack);
                stack = c;
            } else
                node_delete(c);
            c = left;
        } else if (!empty(right)) {
            node_delete(c);
            c = right;
        } else {
            node_delete(c);
            if (!empty(stack)) {
                c = stack;
                stack = left_successor(stack);
                set_left_successor(c, C(0));
           } else return;
        }
    }
}

void run() {}
