"""第十四章。用最小编号和方向去重圈，按六个点的全部置换去重非平面图。"""
from itertools import combinations, permutations, product
from collections import Counter

E = [(1,2),(2,3),(3,4),(1,5),(9,10),(10,11),(11,12),(12,13),(1,9),(2,10),(3,11),(4,12),(5,13),(9,17),(12,17),
     (4,6),(4,14),(6,7),(7,16),(8,16),(6,14),(14,15),(15,16),(14,18),(15,18),(14,8),(16,19),(16,20)]
adj={i:[] for i in range(1,21)}
for u,v in E:
    adj[u].append(v)
    adj[v].append(u)

def visit(path):
    a=path[0]
    for b in adj[path[-1]]:
        if b==a and len(path)>2 and path[1]<path[-1]:
            yield path
        if b>a and b not in path:
            yield from visit(path+[b])
print('14.5', Counter(len(c) for i in adj for c in visit([i])))

def canonical(edges):
    return min(''.join(sorted(''.join(sorted((perm[x-1],perm[y-1]))) for x,y in edges)) for perm in permutations('123456'))
forms={}
def record(name,E):
    E=sorted(tuple(sorted(e)) for e in E)
    forms.setdefault(canonical(E),[]).append((name,E))
k5=list(combinations(range(1,6),2))
for r in range(6):
    record(f'A{r}',k5+[(i,6) for i in range(1,r+1)])
for i in range(4):
    record(f'C{i}',k5[1:]+[(1,6),(2,6)]+[(j,6) for j in range(3,i+3)])
for i in range(4):
    for j in range(i,4):
        record(f'B{i}{j}',list(product((1,2,3),(4,5,6)))+[(1,2),(2,3),(1,3)][:i]+[(4,5),(5,6),(4,6)][:j])
print('14.26',len(forms))
for s in forms.values():
    print(*(x for x,y in s),len(s[0][1]))
print('14.25a',forms.get(canonical([(int(x),int(y)) for x,y in '12 23 34 45 56 61 26 35 13 14 46'.split()])))
