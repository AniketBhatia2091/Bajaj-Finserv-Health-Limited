exports.fibonacci = (n) => {
    if (n <= 0) return [];
    if (n === 1) return [0];
    const res = [0, 1];
    for (let i = 2; i < n; i++)
        res[i] = res[i - 1] + res[i - 2];
    return res;
};

exports.isPrime = (x) => {
    if (x < 2) return false;
    for (let i = 2; i * i <= x; i++)
        if (x % i === 0) return false;
    return true;
};

const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);

exports.lcm = (arr) => {
    if (arr.length === 0) return 0;
    return arr.reduce((a, b) => (a * b) / gcd(a, b));
};

exports.hcf = (arr) => {
    if (arr.length === 0) return 0;
    return arr.reduce((a, b) => gcd(a, b));
};
