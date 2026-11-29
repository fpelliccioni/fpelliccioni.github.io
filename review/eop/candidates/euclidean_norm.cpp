// Copyright (c) 2009 Alexander Stepanov and Paul McJones

double euclidean_norm(double x, double y) {
    return sqrt(x * x + y * y);
}

double euclidean_norm(double x, double y, double z) {
    return sqrt(x * x + y * y + z * z);
}

void run() {
    auto const result = euclidean_norm(3, 4);
}
