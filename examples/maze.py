from collections import deque
n, m = map(int, input().split())
wall = '#' * (m + 2)
g = wall + ''.join('#' + input().strip() + '#' for _ in range(n)) + wall
a, b = g.index('A'), g.index('B')
prev = bytearray(len(g))
q = deque([a])
prev[a] = 255
moves = [1, -1, m + 2, -m - 2]
while q:
    u = q.popleft()
    if u == b:
        break
    for i, step in enumerate(moves):
        v = u + step
        if not prev[v] and g[v] != '#':
            prev[v] = i + 1
            q.append(v)
if not prev[b]:
    print('NO')
else:
    path = []
    while b != a:
        i = prev[b] - 1
        path.append('RLDU'[i])
        b -= moves[i]
    print('YES', len(path), ''.join(reversed(path)), sep='\n')
