"""练习 10-18、10-19，运算表以 0 开始编号。"""
from itertools import product

def classify(A,M):
    n=len(A)
    X=range(n)
    if not n or len(M)!=n or any(len(r)!=n or any(x not in X for x in r) for T in (A,M) for r in T):
        return False,False
    def unit(T):
        return next((i for i in X if all(T[i][j]==j==T[j][i] for j in X)),None)
    def commutes(T):
        return all(T[i][j]==T[j][i] for i,j in product(X,repeat=2))
    z=unit(A)
    if z is None or not commutes(A) or any(z not in row for row in A):
        return False,False
    for a,b,c in product(X,repeat=3):
        if any(T[T[a][b]][c]!=T[a][T[b][c]] for T in (A,M)):
            return False,False
        if M[a][A[b][c]]!=A[M[a][b]][M[a][c]] or M[A[a][b]][c]!=A[M[a][c]][M[b][c]]:
            return False,False
    e=unit(M)
    return True,n>1 and e is not None and commutes(M) and all(i==z or e in M[i] for i in X)

def table(s):
    return [list(map(int,row)) for row in s.split()]

if __name__=="__main__":
    assert classify(table("0123 1230 2301 3012"),table("0000 0202 0000 0202"))==(True,False)
    assert classify(table("0123 1032 2301 3210"),table("0000 0123 0231 0312"))==(True,True)
    print("10-18: ring, not a field. 10-19: field.")
