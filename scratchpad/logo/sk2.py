from sk import *
def blob(pts,closed=True,ten=6): # courbe lisse par points
    n=len(pts);d=f"M{pts[0][0]} {pts[0][1]}"
    for i in range(n):
        a,b,e,g=pts[i-1],pts[i],pts[(i+1)%n],pts[(i+2)%n]
        d+=f" C{b[0]+(e[0]-a[0])/ten} {b[1]+(e[1]-a[1])/ten} {e[0]-(g[0]-b[0])/ten} {e[1]-(g[1]-b[1])/ten} {e[0]} {e[1]}"
    return D(d+"Z")
K={}
# e liquide : oeil + bouche ouverte, accent dans l'oeil
def eliq(R=104,lift=0,core=(46,15,.6,42,122,78),bar=0):
    d=ell(120,120,R)
    eye=D("M52 118 C46 66 84 40 124 40 C166 40 192 62 188 88 C184 112 150 106 122 114 C94 122 56 146 52 118 Z")
    mouth=D("M56 156 C72 142 98 146 126 138 C160 128 190 122 232 128 L230 160 C200 152 186 200 128 200 C92 200 48 176 56 156 Z")
    p=S(d,eye,mouth)
    if core: p=U(p,noyau(*core))
    return p
K['a é liquide']=eliq();K['b sans noyau']=eliq(core=None)
def eliq2(core=True):
    d=ell(120,120,104)
    eye=D("M44 122 C44 74 78 44 122 44 C164 44 190 70 188 96 C186 112 170 104 146 108 C112 114 88 130 66 134 C52 136 44 132 44 122 Z")
    mouth=D("M58 158 C84 160 112 142 150 134 C180 128 206 134 236 134 L234 152 C196 146 178 196 126 196 C92 196 66 178 58 158 Z")
    p=S(d,eye,mouth);return U(p,noyau(44,15,.62,44,116,82)) if core else p
K['c']=eliq2()
# losange doux epais = petales d'origine en version sculptee
K['d']=U(S(disc,vide(66,97,.75)),noyau(56,20,.62))
K['e']=S(disc,vide(60,97,.75))
K['f']=U(S(disc,vide(60,97,.7)),noyau(50,20,.6))
# petale negatif rond + petale positif : O dont le coeur est l'accent, courbe
big=noyau(196,66,.62,45);K['g']=U(S(disc,big),noyau(62,20,.62,45))
# deux masses inclinees (goutte double), vide en S continu
sv=D("M96 12 C150 30 168 62 146 98 C128 128 92 134 84 166 C78 192 100 214 144 230 L70 232 L-10 120 L70 0 Z")
K['h']=S(disc,blob([(120,22),(152,40),(158,78),(134,120),(158,162),(152,200),(120,218),(88,200),(82,162),(106,120),(82,78),(88,40)])) if 0 else U(S(disc,blob([(178,42),(196,74),(168,110),(150,150),(120,190),(74,204),(46,176),(62,138),(92,104),(118,62),(150,36)])),noyau(50,17,.6,45))
if __name__=='__main__': sheet(K,'sk2.png')
