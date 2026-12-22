# Brute force reference for small randomized queries.
n, q = map(int, input().split())
a = list(map(int, input().split()))
assert len(a) == n
for _ in range(q):
    l, r = map(int, input().split())
    assert 1 <= l <= r <= n
    print(sum(a[l-1:r]))
