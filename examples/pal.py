from collections import Counter
freq = Counter(input().strip())
half = ''.join(c * (freq[c] // 2) for c in sorted(freq, reverse=True))
mid = ''.join(c for c in freq if freq[c] % 2)
print('NO SOLUTION' if len(mid) > 1 else half + mid + half[::-1])
