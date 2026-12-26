"""练习 11-50。索引从零开始，返回首个失败的公理。"""
from itertools import product

def check(meet,join,neg):
    n=len(neg)
    X=range(n)
    if not n or len(meet)!=n or len(join)!=n or any(x not in X for x in neg):
        return False, "size or complement"
    for T in meet,join:
        if any(len(row)!=n or any(x not in X for x in row) for row in T):
            return False,"invalid table"
    for T,U in (meet,join),(join,meet):
        for i,j,k in product(X,repeat=3):
            if T[i][j]!=T[j][i] or T[i][U[i][j]]!=i:
                return False,"commutative or absorption"
            if T[T[i][j]][k]!=T[i][T[j][k]]:
                return False,"associative"
            if T[i][U[j][k]]!=U[T[i][j]][T[i][k]]:
                return False,"distributive"
    def bound(T):
        return next((x for x in X if all(T[x][y]==x for y in X)),None)
    bot,top=bound(meet),bound(join)
    for i in X:
        if meet[i][neg[i]]!=bot or join[i][neg[i]]!=top:
            return False, ("complement",i)
    return True,"ok"

if __name__=="__main__":
    def code(s):
        return ["abcd".index(c) for c in s]
    M=list(map(code,"abab bbbb abcd bbdd".split()))
    J=list(map(code,"aacc abcd cccc cdcd".split()))
    assert check(M,J,code("dcda"))==(False,("complement",2))
    assert check(M,J,code("dcba"))[0]
    print(check(M,J,code("dcda")))
