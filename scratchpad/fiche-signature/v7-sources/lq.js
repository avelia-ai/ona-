/* la formule : une goutte tombe, la texture ondule, un actif se raconte. Film rendu en 3D, 24 i/s. */
function LQ(sc){const root=$('#lq'),v=$('#vd'),tn=$('#tn'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,XY=/*PINS*/[[40.04, 51.5], [56.71, 62.12], [29.19, 66.48], [64.85, 46.67]],IMPACT=.92,HOLD=1.1;
[...root.querySelectorAll('.rv1')].forEach((e,i)=>e.style.setProperty('--dl',[.2,.35,1.3][i]+'s'));
$('#al').innerHTML=sc.map((s,i)=>`<button type="button" style="--dl:${.55+i*.13}s"><i class="br"></i><span class="q"><b>${s.name}</b><small>${s.tag}</small></span><span class="d"><span><em>${s.feel}</em><p>${s.short}</p><small>${s.ref.label}</small></span></span></button>`).join('');
$('#pin').innerHTML=sc.map((s,i)=>`<button type="button" class="pn" style="left:${XY[i][0]}%;top:${XY[i][1]}%;--pc:${s.c}" aria-label="${s.name}"></button>`).join('');
const al=$('#al'),rows=[...al.children],pins=[...$('#pin').children];let cur=-1,nx=0,vis=0,hold=0,tm=0,seen=0;
/* hauteur réservée : la page ne bouge pas quand un actif s'ouvre */
const fit=()=>{al.style.minHeight='';const q=rows.reduce((a,r)=>a+r.firstElementChild.nextElementSibling.offsetHeight+(innerWidth<981?31:37),0);al.style.minHeight=q+Math.max(...rows.map(r=>r.querySelector('.d>span').scrollHeight))+'px'};fit();document.fonts&&document.fonts.ready.then(fit);addEventListener('resize',fit);
const act=i=>{cur=i;rows.forEach((r,k)=>{r.classList.toggle('on',k===i);r.setAttribute('aria-expanded',k===i)});pins.forEach((r,k)=>r.classList.toggle('on',k===i));tn.style.setProperty('--c',sc[i].c);tn.style.left=XY[i][0]+'%';tn.style.top=XY[i][1]+'%';tn.classList.remove('go');void tn.offsetWidth;tn.classList.add('go')};
const bar=x=>rows.forEach((r,k)=>r.style.setProperty('--v',k===cur?x:0));
if(still){root.classList.add('go1','go2');v.removeAttribute('preload');act(0);bar(1);rows.forEach((r,i)=>r.onclick=()=>{act(i);bar(1)});return}
let hit=0,ok=1;
const run=()=>{clearTimeout(tm);if(!vis)return;hit=0;try{v.currentTime=0}catch(_){}const p=v.play();p&&p.catch(e=>{if(!vis)return;if(e.name==='AbortError'){tm=setTimeout(run,80);return}ok=0;fall()})};
/* lecture refusée (économie d'énergie) : l'image reste, les actifs défilent */
const fall=()=>{clearTimeout(tm);if(!vis)return;if(!hold){act(nx);nx=(nx+1)%sc.length}bar(1);tm=setTimeout(fall,5200)};
const step=()=>{if(!vis||!ok)return;const t=v.currentTime,d=v.duration||4.33;if(!hit&&t>=IMPACT-.02&&t<IMPACT+1){hit=1;root.classList.add('go2');if(!hold){act(nx);nx=(nx+1)%sc.length}else act(cur)}
if(cur>=0)bar(hold?1:Math.min(1,(t>=IMPACT||!hit?Math.max(0,t-IMPACT):0)/(d-IMPACT+HOLD)));requestAnimationFrame(step)};
v.onended=()=>{tm=setTimeout(run,HOLD*1000)};
const pick=i=>{hold=1;act(i);bar(1);run()};rows.forEach((r,i)=>r.onclick=()=>pick(i));pins.forEach((r,i)=>r.onclick=()=>pick(i));
new IntersectionObserver(E=>{if(E[0].isIntersecting&&!seen){seen=1;v.preload='auto';vis||v.load()}},{rootMargin:'900px 0px'}).observe(root);
new IntersectionObserver(E=>{const y=E[0].intersectionRatio>.22;if(y&&!vis){vis=1;root.classList.add('go1');ok=1;run();requestAnimationFrame(step);setTimeout(()=>{cur<0&&vis&&act(0)},2600)}else if(!E[0].isIntersecting&&vis){vis=0;clearTimeout(tm);v.pause()}},{threshold:[0,.25,.5]}).observe(root)}
