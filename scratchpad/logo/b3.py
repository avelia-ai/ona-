from bl import *
import win, json
E['mix']=win.join(win.P1);E['mini']=win.join(win.parts(31,16,37,14,11,38,win.lp(134,40,192,4,26,2)))
E['leve']=M_=__import__('mix3').M['H1']
Wd['mix']=Wd['leve']=Wd['quatre'];E['levemini']=E['leve']
def board(fn,k,mini,title,cap,tint):
    s=HEAD%title+f'''<div style="width: 1600px; height: 1000px; box-sizing: border-box; background: #FFFFFF; color: #111111; font-family: 'Hanken Grotesk', sans-serif; display: grid; grid-template-columns: 800px 460px 340px">
  <div style="box-sizing: border-box; padding: 56px; display: flex; flex-direction: column; justify-content: space-between">
    <h1 style="margin: 0; font-size: 30px; line-height: 1.2; font-weight: 600">{title}</h1>
    <div style="display: flex; flex-direction: column; align-items: center; gap: 56px">{em(k,420,lab="Emblème Onaé, "+title)}{wd(k,350,lab=True)}</div>
    <p style="margin: 0; font-size: 22px; line-height: 1.4; color: #333333; max-width: 600px">{cap}</p>
  </div>
  <div style="background: {tint}; display: flex; align-items: center; justify-content: center">{bottle(k,800)}</div>
  <div style="display: grid; grid-template-rows: 340px 330px 330px">
    <div style="background: #111111; display: flex; align-items: center; justify-content: center">{em(k,200,'#FFFFFF')}</div>
    <div style="display: flex; align-items: center; justify-content: center; gap: 18px">{em(k,68)}{wd(k,170)}</div>
    <div style="background: #F3F4F5; display: flex; align-items: center; justify-content: center; gap: 30px">{em(k,96)}{em(k,48)}{em(mini,24)}{em(mini,16)}</div>
  </div>
</div>
'''+tail(1600,1000)
    open(P+fn,'w').write(s)
board('MelangeLogo.dc.html','mix','mini','Onaé, le é en quatre pétales',"Quatre pétales, posés sur le contour d'un O, écrivent un é : l'accent, la voûte, l'onde et la coupe.",'#D6E8F7')
board('MelangeLeve.dc.html','leve','levemini','Variante : le pétale levé',"Le O en quatre pétales. L'un d'eux se soulève et devient l'accent.",'#E2DCF4')
# gammes
G4=[('o·boost',0,'#3E86C2','#D6E8F7'),('o·care',1,'#7A64BD','#E2DCF4'),('o·hydraline',2,'#23857A','#D5EBE6'),('o·répare',3,'#C96F3B','#F8E3D6')]
def col(cs,size): return f'<svg viewBox="0 0 240 240" width="{size}" height="{size}" aria-hidden="true">'+''.join(f'<path fill-rule="evenodd" fill="{c}" d="{svgd(p)}"/>' for p,c in zip(win.P1,cs))+'</svg>'
cells=''
for n,i,c,bg in G4:
    cs=['#111111']*4;cs[i]=c
    cells+=f'<div style="background: {bg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 36px">{col(cs,280)}<div style="font-size: 34px; line-height: 1.2; font-weight: 600">{n}</div></div>\n'
open(P+'MelangeGammes.dc.html','w').write(HEAD%'Un pétale par gamme'+f'''<div style="width: 1600px; height: 640px; box-sizing: border-box; color: #111111; font-family: 'Hanken Grotesk', sans-serif; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr))">
{cells}</div>
'''+tail(1600,640))
j=json.load(open(P+'canvas.json'))
if j['pages'][0]['id']!='tour3': j['pages'].insert(0,{"id":"tour3","name":"Le mélange"})
j['launch']['page']='tour3'
for fn,x,y,h,t in(('MelangeLogo.dc.html',0,0,1000,'Le é en quatre pétales'),('MelangeGammes.dc.html',0,1120,640,'Un pétale par gamme'),('MelangeLeve.dc.html',1680,0,1000,'Variante : le pétale levé')):
    j['boards'][fn]=dict(x=x,y=y,w=1600,h=h,title=t,page='tour3')
    if fn not in j['order']: j['order'].append(fn)
json.dump(j,open(P+'canvas.json','w'),ensure_ascii=False)
