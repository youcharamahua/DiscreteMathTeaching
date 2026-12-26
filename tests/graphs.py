"""第十二章复算。所有图按正文中的顶点号输入，矩阵数组从零编号。"""
from itertools import combinations, permutations, product
from collections import deque,Counter
from math import inf
from heapq import heappop, heappush

def matrix(n,E,directed=True):
    A=[[0]*n for _ in range(n)]
    B=[[0]*len(E) for _ in range(n)]
    for k,(u,v) in enumerate(E):
        u-=1;v-=1
        A[u][v]=B[u][k]=1
        if not directed:A[v][u]=1
        B[v][k]=-1 if directed else 1
    return A,B

def multiply(A,B):
    return [[sum(x*y for x,y in zip(row,col)) for col in zip(*B)] for row in A]

def walks(A,start,end,k):
    paths=[(start,)]
    for _ in range(k):
        paths=[path+(j,) for path in paths for j,val in enumerate(A[path[-1]-1],1) if val]
    return [''.join(map(str,path)) for path in paths if path[-1]==end]

def cycles(A):
    X=list(range(len(A)))
    return [''.join(str(i+1) for i in p) for n in range(2,len(X)+1)
            for p in permutations(X,n) if p[0]==min(p)
            and all(A[i][j] for i,j in zip(p,p[1:]+p[:1]))]

def floyd(n,E,undirected=True):
    D=[[0 if i==j else inf for j in range(n)] for i in range(n)]
    for u,v,w in E:
        D[u-1][v-1]=w
        if undirected:D[v-1][u-1]=w
    for k,i,j in product(range(n),repeat=3):
        D[i][j]=min(D[i][j],D[i][k]+D[k][j])
    return D

def dijkstra(n,E,source=1):
    graph={i:[] for i in range(1,n+1)}
    for u,v,w in E:
        graph[u].append((v,w));graph[v].append((u,w))
    paths={};queue=[(0,(source,))]
    while queue:
        d,path=heappop(queue)
        i=path[-1]
        if i in paths:continue
        paths[i]=(d,path)
        for j,w in graph[i]:
            if j not in paths:heappush(queue,(d+w,path+(j,)))
    return paths

def bfs(init,goal,nextstates):
    q=deque([[init]]);seen={init}
    while q:
        path=q.popleft()
        if goal(path[-1]):return path,len(seen)
        for nxt in nextstates(path[-1]):
            if nxt not in seen:seen.add(nxt);q.append(path+[nxt])
    return None,len(seen)

def couples(n,k):
    # 偶数下标为丈夫，奇数下标为妻子，0 为出发岸，1 为目标岸。
    def safe(x):
        for side in (0,1):
            if side in x[::2] and any(x[i]==side and x[i-1]!=side for i in range(1,len(x),2)):
                return False
        return True
    def succ(state):
        boat,*x=state
        for r in range(1,k+1):
            for group in combinations([i for i,t in enumerate(x) if t==boat],r):
                y=x[:]
                for i in group:y[i]^=1
                if safe(y):yield (boat^1,*y)
    return bfs((0,)*(2*n+1),all,succ)

def jugs():
    cap=(12,7,4)
    def succ(x):
        for i,j in permutations(range(3),2):
            y=list(x);m=min(x[i],cap[j]-x[j]);y[i]-=m;y[j]+=m
            yield tuple(y)
    return bfs((12,0,0),lambda x:x==(6,6,0),succ)[0]

def iso(U,V,n):
    def graph(E):
        a={i:set() for i in range(1,n+1)}
        for x,y in E:a[x].add(y);a[y].add(x)
        return a
    g,h=map(graph,(U,V))
    def extend(m):
        if len(m)==n:return m
        u=len(m)+1
        for v in h:
            if v not in m.values() and all((i in g[u])==(j in h[v]) for i,j in m.items()):
                found=extend({**m,u:v})
                if found:return found
    return extend({})

def simple3():
    arcs=list(permutations('123',2));graphs={}
    for k in range(7):
        for group in combinations(arcs,k):
            norm=min(tuple(sorted(p[int(i)-1]+p[int(j)-1] for i,j in group)) for p in permutations('123'))
            x=set(norm)
            graphs[norm]=tuple(all(v+u in x for u,v in x) if i==0 else all(v+u not in x for u,v in x) if i==1 else all(a+d in x for a,b in x for c,d in x if b==c) for i in range(3))
    return graphs

PETERSEN=[(1,2),(2,3),(3,4),(4,5),(1,5),(1,10),(2,6),(3,7),(4,8),(5,9),(10,7),(10,8),(6,9),(6,8),(7,9)]
OTHER=[(1,2),(2,3),(3,4),(4,5),(5,6),(6,1),(1,7),(2,9),(3,8),(4,7),(5,9),(6,8),(7,10),(8,10),(9,10)]
E23=[(1,5),(1,6),(6,5),(1,2),(6,3),(5,4),(2,3),(3,4),(2,4)]
E24=[(1,2),(1,4),(2,4),(4,2),(2,3),(3,2),(3,4)]
E26=[(1,5),(2,5),(3,2),(4,1),(5,3)]
E29=[(1,2),(1,3),(1,5),(2,3),(2,5)]
E35=[(1,2,2),(1,3,8),(1,4,1),(2,3,6),(2,5,1),(3,4,7),(3,5,5),(3,6,1),(3,7,2),(4,7,9),(5,6,3),(5,8,2),(5,9,9),(6,7,4),(6,9,6),(7,9,3),(7,10,1),(8,9,7),(8,11,9),(9,10,1),(9,11,2),(10,11,4)]
E36=[(1,2,1),(1,3,4),(2,3,2),(2,4,7),(2,5,5),(3,5,1),(4,5,3),(4,6,2),(5,6,6)]
E38=[(5*i+j+1,5*i+j+2,x) for i,r in enumerate(((3,6,2,4),(4,2,4,3),(6,1,1,5),(3,2,4,4),(7,1,7,4))) for j,x in enumerate(r)]+[(5*i+j+1,5*i+j+6,x) for i,r in enumerate(((2,1,2,3,1),(7,3,7,3,2),(3,5,3,5,7),(4,1,4,3,2))) for j,x in enumerate(r)]
E39=[(1,2,3),(1,3,2),(1,4,4),(2,3,0),(2,5,4),(3,4,2),(3,5,4),(3,6,4),(4,7,5),(5,6,0),(5,7,3),(5,9,6),(6,8,3),(7,8,1),(8,9,1)]
A1=[[int(x) for x in row] for row in '00111 00001 10010 10101 11010'.split()]
A2=[[int(x) for x in row] for row in '00011 00100 00000 10101 10010'.split()]
def critical(E):
    te=[0]*10;tl=[inf]*10
    for u,v,w in sorted(E):te[v]=max(te[v],te[u]+w)
    tl[9]=te[9]
    for u,v,w in sorted(E,reverse=True):tl[u]=min(tl[u],tl[v]-w)
    return te[1:],tl[1:],[e for e in E if te[e[0]]+e[2]==tl[e[1]]]

if __name__=='__main__':
    print(simple3(),iso(PETERSEN,OTHER,10))
    A,F=matrix(4,E24)
    for k in range(2,5):print(k,walks(A,1,4,k))
    for a in A1,A2:print(cycles(a))
    for n,k in ((3,2),(4,2),(4,3)):
        r,num=couples(n,k)
        print(n,k,num,[''.join('AaBbCcDd'[j] for j in range(2*n) if a[j+1]!=b[j+1]) for a,b in zip(r,r[1:])] if r else None)
    print(jugs())
    for n,E in ((11,E35),(6,E36),(25,E38)):
        D=floyd(n,E)
        for i in range(1,n+1):
            P=dijkstra(n,E,i)
            assert D[i-1]==[P[j][0] for j in range(1,n+1)]
        print(dijkstra(n,E))
        if n==6:print(D)
    print(critical(E39))
