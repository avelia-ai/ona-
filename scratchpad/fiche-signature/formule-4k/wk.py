import sys,time,subprocess,os
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
o=Options();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'
import glob
g=glob.glob('/usr/lib/x86_64-linux-gnu/webkit*/MiniBrowser');print(g);o.binary_location=g[0]
o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'))
W,H=map(int,sys.argv[1].split('x'));d.set_window_size(W,H);d.set_page_load_timeout(90)
d.get('http://localhost:4321/produits/serum-anti-age-peptides');time.sleep(3)
print(d.execute_script("return [navigator.userAgent,innerWidth,innerHeight,devicePixelRatio]"))
d.execute_script("window.__dbg=1;const s=document.createElement('style');s.textContent='#oc,.oc,.ox,.sk,#sticky,.header,header{display:none!important}';document.head.appendChild(s)")
for y in range(0,12000,500):
    if d.execute_script("scrollTo(0,arguments[0]);return document.querySelector('#lq').getBoundingClientRect().top<innerHeight",y):break
    time.sleep(.08)
d.execute_script("scrollTo(0,document.querySelector('#lq').getBoundingClientRect().top+scrollY)")
t0=time.time()
for t in map(float,sys.argv[3].split(',')):
    time.sleep(max(0,t-(time.time()-t0)));d.save_screenshot(f'/tmp/wk/{sys.argv[2]}-{t}.png');print(t,round(time.time()-t0,2))
print(d.execute_script("const c=document.querySelector('.fx-gl');return [document.querySelector('.fx-ph').currentSrc,c&&c.innerHTML.slice(0,120),document.querySelector('.fx-ln').className,document.querySelector('.fx-ph').naturalWidth]"))
print(d.execute_async_script("const cb=arguments[0];const T=[];let l=performance.now();const f=()=>{const n=performance.now();T.push(n-l);l=n;T.length<120?requestAnimationFrame(f):cb([T.reduce((a,b)=>a+b)/T.length,Math.max(...T.slice(5))])};requestAnimationFrame(f)"))
d.quit()
