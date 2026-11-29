// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C>
    requires BidirectionalBifurcateCoordinate<C>
int traverse_step(visit& v, C& c) {
    // Precondition: $\func{has\_predecessor}(c) \vee v \neq post$
    switch (v) {
    case pre:
        if (has_left_successor(c))  {
                     c = left_successor(c);  return 1;
        }   v = in;                          return 0;
    case in:
        if (has_right_successor(c)) {
            v = pre; c = right_successor(c); return 1;
        }   v = post;                        return 0;
    case post:
        if (is_left_successor(c))
            v = in;
                     c = predecessor(c);     return -1;
    }
}

void run() {}
