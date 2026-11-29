template<typename T>
    requires Regular<T>
void deallocate_array(pointer(array_prefix<T>) p) {
    free(p);
}

void run() {}
