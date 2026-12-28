from on import *
def arcpetal(t,outd,ind):
    m=t/math.sqrt(2);ch=t*math.sqrt(2);r=lambda s:(ch*ch/4+s*s)/(2*s)
    return D(f"M120 {120-t} A{r(outd-m)} {r(outd-m)} 0 0 1 {120+t} 120 A{r(ind-m)} {r(ind-m)} 0 0 0 120 {120-t} Z")
def petals(t,outd,ind): return [rot(arcpetal(t,outd,ind),x) for x in(0,90,180,270)]
