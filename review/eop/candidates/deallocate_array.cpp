// Copyright (c) 2009 Alexander Stepanov and Paul McJones

template<typename T>
    requires Regular<T>
void deallocate_array(pointer(array_prefix<T>) p) {
    free(p);
}

void run() {}
