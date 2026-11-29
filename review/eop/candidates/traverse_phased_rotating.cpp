// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename C, typename Proc>
    requires EmptyLinkedBifurcateCoordinate<C> && Procedure<Proc> && (Arity<Proc> == 1) && SameAs<C, InputType<Proc, 0>>
Proc traverse_phased_rotating(C c, int phase, Proc proc) {
    // Precondition: $\property{tree}(c) \wedge 0 \leq phase < 3$
    phased_applicator<int, Proc> applicator(3, phase, 0, proc);
    return traverse_rotating(c, applicator).proc;
}

void run() {}
