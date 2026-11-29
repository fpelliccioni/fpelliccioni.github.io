// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
DistanceType(pointer(T)) size(temporary_buffer<T> const& b) {
    return b.n;
}

template<int k, typename T>
    requires Regular<T>
int size(array_k<k, T> const&) // unused parameter name dropped to avoid warning
{
    return k;
}

template<typename W>
    requires Linearizeable<W>
DistanceType<IteratorType<W>> size(W const& x) {
    return end(x) - begin(x);
}

template<typename I>
    requires Readable<I> && Iterator<I>
DistanceType<I> size(counted_range<I> const& x) { return x.n; }

void run() {}
