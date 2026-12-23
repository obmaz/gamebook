/** 종이 인형극 시험판: 주먹다짐. 부품 그림은 tools/cuts/puppet.py가 만든다 */
/** 부품 이름과 흰 종이 테두리의 너비 */
const PAD={isamu0: 10.5, isamu1: 10.5, isamu2: 10.5, isamu3: 10.5, isamu4: 10.5, isamu5: 10.5, isamu0a: 9.3, isamu0b: 9.6, boss0: 10.5, boss1: 10.5, boss2: 10.5, boss3: 10.5, boss4: 10.5, boss5: 10.5, boss0a: 9.8, boss0b: 9.8, men: 8.8, wall: 0};
const cv=document.getElementById('c'),g=cv.getContext('2d'),say=document.getElementById('say'),again=document.getElementById('again'),I={},R=Math.PI/180;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,ez=x=>{x=clamp(x);return x*x*(3-2*x)},pop=x=>{x=clamp(x);return 1+2.4*(x-1)**3+1.4*(x-1)**2};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ── 무대: 가로 1000. 깊이 z가 클수록 앞에 있는 종이라 시점을 따라 더 많이 움직이고 그림자도 멀리 진다 ── */
let vw,vh,S,OX,OY,dpr;const H=1290,cam={x:0,y:0,tx:0,ty:0};
function fit(){dpr=Math.min(devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;cv.width=vw*dpr;cv.height=vh*dpr;S=Math.min(vw/1000,(vh-76)/1235);OX=(vw-1000*S)/2;OY=Math.max(0,(vh-1235*S-150)*.45);const top=Math.min(OY+1238*S,vh-78);say.style.top=top+'px';again.style.top=(top+150<vh?top+96:top-64)+'px'}
const at=(x,y,z)=>{const p=1+z*.00042;return[500+(x-500)*p+cam.x*z*.46,620+(y-620)*p+cam.y*z*.28,p]};
const layer=(x,z,f)=>{const[a,b,p]=at(0,0,z);x.save();x.translate(a,b);x.scale(p,p);f(x);x.restore()};
/* ── 인형 뼈대 ── */
const RIG={isamu:{d:1,k:1,head:[.70,[.42,.90]],torso:[1,[.5,.92],[.60,.10],[.44,.24]],ua:[.68,[.5,.13],[.48,.90]],fa:[.68,[.40,.07],[.62,.90]],th:[.92,[.5,.12],[.42,.92]],sh:[.92,[.38,.07],[.42,.98]]},
 boss:{d:-1,k:1.07,head:[.70,[.62,.86]],torso:[1.06,[.55,.90],[.48,.10],[.50,.24]],ua:[.72,[.5,.13],[.5,.90]],fa:[.72,[.55,.07],[.45,.90]],th:[.92,[.55,.12],[.32,.92]],sh:[.92,[.68,.07],[.62,.98]]}};
const N={head:0,torso:1,ua:2,fa:3,th:4,sh:5},tinted={};
function tint(n,col,key){const k=n+key;if(tinted[k])return tinted[k];const i=I[n],o=document.createElement('canvas');o.width=i.width;o.height=i.height;const x=o.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=col;x.fillRect(0,0,o.width,o.height);return tinted[k]=o}
function soft(n){const k=n+'soft';if(tinted[k])return tinted[k];const i=I[n],o=document.createElement('canvas'),m=30;o.width=i.width+m*2;o.height=i.height+m*2;const x=o.getContext('2d');x.shadowColor='rgba(20,14,6,.62)';x.shadowBlur=14;x.shadowOffsetX=5000;x.drawImage(i,m-5000,m);return tinted[k]=o}
const rot=([a,b],w)=>[a*Math.cos(w)-b*Math.sin(w),a*Math.sin(w)+b*Math.cos(w)];
const box=n=>[I[n].width-2*PAD[n],I[n].height-2*PAD[n]];
class Puppet{
 constructor(who,x){this.who=who;this.r=RIG[who];this.s=.60*this.r.k;this.p={x,lean:0,head:0,f1:0,f2:0,b1:0,b2:0,l1:0,l2:0,m1:0,m2:0,lift:0,up:0};this.v={};this.t={...this.p};this.face='';this.faceT=1;this.k=120;this.damp=15;this.tapes=[];this.fist=[0,0];this.sho=[0,0]}
 to(t,k=120,damp=15){Object.assign(this.t,t);this.k=k;this.damp=damp}
 look(f){if(this.face!==f){this.prev=this.face;this.face=f;this.faceT=0}}
 step(dt){for(const q in this.p){const v=this.v[q]=(this.v[q]||0)+((this.t[q]-this.p[q])*this.k-(this.v[q]||0)*this.damp)*dt;this.p[q]+=v*dt}this.faceT=Math.min(1,this.faceT+dt*5)}
 vec(b,a,q){const[w,h]=box(this.who+N[b]),z=this.r[b][0]*this.s/.75;return[(q[0]-a[0])*w*z,(q[1]-a[1])*h*z]}
 /** 부품 자리를 셈한다. 그림자와 본 그림이 같은 자리를 쓴다 */
 lay(){const p=this.p,r=this.r,d=r.d,s=this.s,L=[],V=this.vec.bind(this);
  const reach=(a,b)=>rot(V('th',r.th[1],r.th[2]),-d*a*R)[1]+rot(V('sh',r.sh[1],r.sh[2]),-d*(a+b)*R)[1];
  const hy=1000-Math.max(reach(p.l1,p.l2),reach(p.m1,p.m2))-p.lift,o=[p.x,hy],T=d*p.lean*R,add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
  const sho=add(o,rot(V('torso',r.torso[1],r.torso[3]),T)),nek=add(o,rot(V('torso',r.torso[1],r.torso[2]),T));this.sho=sho;this.nek=nek;this.hip=o;this.tilt=T;
  const two=(b1,b2,a,b,j,z,sd)=>{const q=-d*a*R,q2=-d*(a+b)*R,e=add(j,rot(V(b1,r[b1][1],r[b1][2]),q)),up={b:b1,q,at:j,z,sd,pin:1},lo={b:b2,q:q2,at:e,z:z+(b1==='ua'?7:-3),sd,pin:1};if(b1==='ua'&&!sd)this.fist=add(e,rot(V('fa',r.fa[1],r.fa[2]),q2));L.push(...(b1==='th'?[lo,up]:[up,lo]))};
  two('ua','fa',p.b1,p.b2,[sho[0]+d*34*s,sho[1]],-24,1);two('th','sh',p.m1,p.m2,[o[0]+d*14*s,o[1]],-16,1);
  L.push({b:'head',q:d*(p.head+p.lean*.6)*R,at:nek,z:-4});two('th','sh',p.l1,p.l2,[o[0]-d*10*s,o[1]],-2);L.push({b:'torso',q:T,at:o,z:8});two('ua','fa',p.f1,p.f2,sho,20);return this.L=L}
 name(e){if(e.b!=='head')return this.who+N[e.b];return this.who+'0'+(this.faceT<.5?this.prev||'':this.face)}
 put(x,e,mode){const n=this.name(e),i=I[n],r=this.r[e.b],m=PAD[n],[w,h]=box(n),z=r[0]*this.s/.75*(e.b==='head'?box(this.who+'0')[1]/h:1),flip=e.b==='head'?Math.max(.04,Math.abs(1-2*ez(this.faceT))):1,px=-(r[1][0]*w+m),py=-(r[1][1]*h+m);
  x.save();x.translate(...e.at);x.rotate(e.q);x.scale(z*flip,z);
  if(mode==='flat')x.drawImage(tint(n,'#1a1206','k'),px,py);
  else if(mode==='soft')x.drawImage(soft(n),px-30,py-30);
  else if(mode==='edge')x.drawImage(tint(n,'#a89a7d','e'),px,py);
  else x.drawImage(e.sd?tint(n,'rgba(40,30,15,.2)','s'):i,px,py);x.restore()}
 draw(x,z0){const near=e=>z0+e.z*1.6;
  for(const e of this.L){const z=near(e);
   layer(x,z,c=>{c.save();c.translate(9+e.z*.12,13+e.z*.12);this.put(c,e,'soft');c.restore();
    c.save();c.translate(-cam.x*5+1.5,3.5);this.put(c,e,'edge');c.restore();c.save();c.translate(-cam.x*2.5+.8,1.8);this.put(c,e,'edge');c.restore();this.put(c,e);
    if(e.b==='torso')this.tapes.forEach((t,i)=>{c.save();c.translate(...e.at);c.rotate(e.q);c.translate(t[0]*this.s,t[1]*this.s);c.rotate(t[2]);c.lineJoin='miter';for(const[w,q]of[[13,'#14120e'],[7,'#faf7ee']]){c.beginPath();c.moveTo(2,-58);for(let k=1;k<8;k++)c.lineTo(k%2?-9:8,-58+k*16.5);c.lineWidth=w;c.strokeStyle=q;c.stroke()}c.globalAlpha=clamp(t[3]);c.fillStyle='rgba(255,226,120,.86)';c.strokeStyle='rgba(150,110,30,.5)';c.lineWidth=1.5;c.beginPath();c.moveTo(-62,-15);for(let k=0;k<5;k++)c.lineTo(k%2?-58:-64,-15+k*7.5);c.lineTo(62,15);for(let k=0;k<5;k++)c.lineTo(k%2?58:64,15-k*7.5);c.closePath();c.fill();c.stroke();c.restore()});});
   if(e.pin&&!(e.sd&&(e.b==='ua'||e.b==='th')))layer(x,z+2,c=>pin(c,...e.at))}}}
function pin(c,X,Y){c.beginPath();c.arc(X+2,Y+3.5,9,0,7);c.fillStyle='rgba(20,14,6,.4)';c.fill();c.beginPath();c.arc(X,Y,8.5,0,7);c.fillStyle='#c99a35';c.fill();c.lineWidth=1.6;c.strokeStyle='#5b4212';c.stroke();c.beginPath();c.arc(X-2.6,Y-2.8,2.8,0,7);c.fillStyle='#fff0bd';c.fill()}
/* ── 자세 ── */
const G={lean:4,head:0,f1:38,f2:88,b1:58,b2:70,l1:24,l2:-26,m1:-16,m2:-20,lift:0},DUCK={lean:52,head:-30,f1:30,f2:110,b1:50,b2:100,l1:88,l2:-118,m1:18,m2:-104};
const HX=290,BX=725,WIND={x:BX+15,lean:-14,head:4,f1:-62,f2:104,b1:55,b2:60,l1:30,l2:-14,m1:-14,m2:-34},SWING={x:640,lean:24,head:-14,f1:98,f2:0,b1:-30,b2:80,l1:46,l2:-44,m1:-36,m2:-4},OVER={x:700,lean:34,head:-6,f1:66,f2:22,b1:-10,b2:60,l1:50,l2:-52,m1:-36,m2:-6},FLY={x:800,lean:-24,head:-24,f1:78,f2:18,b1:95,b2:10,l1:34,l2:-8,m1:10,m2:-18},SIT={x:800,lean:-8,head:32,f1:14,f2:14,b1:26,b2:20,l1:100,l2:-40,m1:94,m2:-32};
let hero,boss,st,tm,crouch,duck,pull,arm,hits,puffs,shake,flash,men,slow,done,charge,T0=0,seen={};
const talk=s=>{if(say.textContent!==s)say.textContent=s},set=(s)=>{st=s;tm=0};
function start(){hero=new Puppet('isamu',HX);boss=new Puppet('boss',BX);Object.assign(hero.p,G,{x:HX});Object.assign(hero.t,hero.p);Object.assign(boss.p,G,{x:BX});Object.assign(boss.t,boss.p);crouch=duck=pull=0;arm=null;hits=0;puffs=[];shake=0;flash=0;men=0;done=false;charge=0;T0=0;again.style.display='none';set('open');talk('감방장이 시비를 걸어 왔다.')}
function burst(x,y,txt,r=120){puffs.push({x,y,txt,r,t:0,a:(Math.random()-.5)*.5});for(let i=0;i<14;i++)puffs.push({x,y,bit:1,t:0,vx:(Math.random()-.5)*900,vy:-Math.random()*700-80,w:10+Math.random()*18,a:Math.random()*6,va:(Math.random()-.5)*14,c:i%3?'#faf7ee':'#ffe95c'});shake=calm?0:1}
/* 감방장이 쉬었다가 겨누고(크게 젖힘) 휘두른다. 유저는 겨누는 동안 이사무를 아래로 당겨 둔다 */
function logic(dt){tm+=dt;T0+=dt;const fast=hits?.72:1;
 if(st==='open'){if(tm>1.7)set('wait')}
 else if(st==='wait'){boss.to({...G,x:BX,lean:6+Math.sin(T0*3)*2},90,14);boss.look('');if(tm>.75*fast){set('wind');talk(seen.duck?'또 온다. 당겨서 피해!':'주먹이 온다! 아래 종이 탭을 당겨 피하세요.')}}
 else if(st==='wind'){boss.to(WIND,46,11);const hold=(seen.duck?1.15:2.6)*fast;if(tm>hold||(!seen.duck&&crouch>.8&&tm>.9)){set('swing');boss.to(SWING,330,26)}}
 else if(st==='swing'){if(tm>.13){if(crouch>.55){seen.duck=1;set('miss');talk('피했다! 주먹을 뒤로 당겼다 놓으세요.');puffs.push({x:360,y:330,txt:'휙',r:0,t:0,a:-.15})}else{set('ouch');hero.look('b');if(hero.tapes.length<4)hero.tapes.push([[10,-190,-.5,0,0],[-20,-120,.35,0,0],[30,-255,.2,0,0],[0,-70,-.15,0,0]][hero.tapes.length]);hero.to({x:225,lean:-24,head:-22,f1:70,f2:30,b1:95,b2:20,l1:36,l2:-10,m1:-4,m2:-20},230,17);burst(345,420,'퍽',78);talk('맞았다! 종이가 찢어졌다.')}}}
 else if(st==='ouch'){if(tm>.8&&!hero.taped){hero.taped=1;hero.tapes.forEach(t=>t[4]=1);talk('테이프로 붙였으니 다시!')}if(tm>1.7){hero.taped=0;hero.look('');set('wait')}}
 else if(st==='miss'){boss.to(OVER,70,13);if(tm>(seen.punch?4.2:9)){talk('늦었다. 감방장이 다시 자세를 잡는다.');set('wait')}}
 else if(st==='punch'){if(tm>.1&&!charge.hit){charge.hit=1;const q=charge.q;if(q>.45){hits++;seen.punch=1;boss.look(hits>1?'b':'a');burst(hero.fist[0]+30,hero.fist[1],hits>1?'콰당':'퍽',62+q*26);boss.to(hits>1?FLY:{...FLY,x:775,lean:-18},hits>1?210:190,17);talk(hits>1?'한 방 먹였다!':'제대로 들어갔다! 한 번 더.')}else{burst(hero.fist[0]+20,hero.fist[1],'톡',46);talk('너무 약하다. 더 멀리 당기세요.')}}
  if(tm>.95){arm=null;pull=0;if(hits>1){set('end')}else if(charge.q>.45){set('wait')}else set('miss')}}
 else if(st==='end'){if(tm>.1)boss.to(SIT,60,11);men=clamp(tm-.6);if(tm>1&&!done){done=true;talk('감방장이 쓰러졌다. 이제 아무도 이사무를 얕보지 않는다.');again.style.display='block'}}
 for(const t of hero.tapes)t[3]=Math.min(1,t[3]+dt*4*t[4]);
 // 이사무: 웅크린 정도와 당긴 팔을 그대로 자세로 옮긴다
 crouch+=(duck-crouch)*Math.min(1,dt*16);
 if(st==='punch'){hero.look('a');const u=charge.q;hero.to({x:HX+70+u*50,lean:20,head:-6,f1:102,f2:4,b1:5,b2:100,l1:44,l2:-42,m1:-36,m2:-6,lift:0},tm<.5?420:110,tm<.5?30:16)}
 else if(st!=='ouch'){const t={x:HX};for(const q in G)t[q]=mix(G[q],DUCK[q]??0,crouch);if(pull>0){t.f1=mix(t.f1,-66,pull);t.f2=mix(t.f2,112,pull);t.lean=mix(t.lean,-12,pull);t.x=HX-pull*46;t.head=pull*8}t.lean+=Math.sin(T0*2.6)*1.2;hero.to(t,190,20);if(st!=='end')hero.look('')}
 if(st==='end'&&tm<.8)hero.look('a');else if(st==='end')hero.look('');
 hero.step(dt);boss.step(dt);shake=Math.max(0,shake-dt*3.2);for(const p of puffs){p.t+=dt;if(p.bit){p.vy+=1700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;p.vx*=.985}}puffs=puffs.filter(p=>p.t<(p.bit?1.5:.75))}
/* ── 그리기 ── */
const low=document.createElement('canvas');low.width=250;low.height=325;
function cast(x,dolls,z,dx,dy,a){const l=low.getContext('2d');l.setTransform(1,0,0,1,0,0);l.clearRect(0,0,250,325);l.scale(.25,.25);dolls(l);x.save();x.globalAlpha=a;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';layer(x,z,c=>c.drawImage(low,dx,dy,1000,1300));x.restore()}
function poly(x,p,f){x.beginPath();p.forEach(q=>x.lineTo(...q));x.closePath();x.fillStyle=f;x.fill()}
const quad=(x,a,b)=>[at(a[0],a[1],a[2]),at(b[0],b[1],b[2])];
function stand(x,X,Y,u,f){x.save();x.translate(X,Y);x.scale(1,Math.max(.001,u));x.translate(-X,-Y);f(x);x.restore()}
function arrow(x,X,Y,a,u){x.save();x.translate(X,Y);x.rotate(a);x.translate(u*16,0);x.beginPath();x.moveTo(-46,-11);x.lineTo(4,-11);x.lineTo(4,-30);x.lineTo(46,0);x.lineTo(4,30);x.lineTo(4,11);x.lineTo(-46,11);x.closePath();x.fillStyle='#ffe95c';x.strokeStyle='#14120e';x.lineWidth=5;x.lineJoin='round';x.stroke();x.fill();x.restore()}
function render(){
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#0d1a30';g.fillRect(0,0,vw,vh);const sp=g.createRadialGradient(vw/2,vh*.42,20,vw/2,vh*.42,Math.max(vw,vh)*.75);sp.addColorStop(0,'rgba(120,150,200,.34)');sp.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sp;g.fillRect(0,0,vw,vh);
 g.translate(OX,OY);g.scale(S,S);if(shake>0)g.translate(Math.sin(T0*90)*shake*13,Math.cos(T0*77)*shake*8);
 const op=st==='open'?tm:9,u1=pop((op-.1)/.6),u2=pop((op-.55)/.5),u3=pop((op-.8)/.5),x=g;
 // 펼친 책: 무대 바닥
 const far=-30,near=520,fl=[at(28,905,far),at(972,905,far),at(985,1075,near),at(15,1075,near)];
 for(let i=5;i>=0;i--)poly(x,fl.map(([a,b],k)=>[a+(k%3?1:-1)*i*2.5,b+i*5+6]),i%2?'#d8cfb8':'#f1ead8');
 const fg=x.createLinearGradient(0,fl[0][1],0,fl[2][1]);fg.addColorStop(0,'#d9d0ba');fg.addColorStop(.25,'#f3ecdb');fg.addColorStop(1,'#fbf8ef');poly(x,fl,fg);
 x.save();x.strokeStyle='rgba(60,45,20,.22)';x.lineWidth=2;const a0=at(500,905,far),a1=at(500,1075,near);x.beginPath();x.moveTo(a0[0],a0[1]);x.lineTo(a1[0],a1[1]);x.stroke();x.restore();
 // 뒷벽: 종이 한 장이 일어선다
 layer(x,-30,c=>stand(c,500,925,u1,c=>{c.fillStyle='rgba(0,0,0,.4)';c.fillRect(52,62,924,868);c.fillStyle='#a89a7d';c.fillRect(38-cam.x*4,40,926,890);c.fillStyle='#faf7ee';c.fillRect(34,34,932,892);c.drawImage(I.wall,60,40,880,870,48,48,904,866)}));
 // 옆 날개: 앞으로 접힌 종이 기둥
 const wing=(X,d)=>{const a=at(X,40,-28),b=at(X,926,-28),c=at(X-d*52,-4,150),e=at(X-d*52,985,150),k=u1,Yb=(q,b)=>b+(q-b)*k,G2=x.createLinearGradient(a[0],0,c[0],0);G2.addColorStop(0,'#8f866f');G2.addColorStop(1,'#efe7d3');poly(x,[[a[0],Yb(a[1],b[1])],[c[0],Yb(c[1],e[1])],[e[0],e[1]],[b[0],b[1]]],G2);x.strokeStyle='#faf7ee';x.lineWidth=6;x.beginPath();x.moveTo(c[0],Yb(c[1],e[1]));x.lineTo(e[0],e[1]);x.stroke()};wing(36,1);wing(964,-1);
 // 구경꾼
 if(u2>.01){const mi=I.men,hop=st==='end'?Math.abs(Math.sin(T0*9))*26*men:0,Mx=325-(st==='end'?0:Math.sin(T0*17)*1.6),k=1.0,md=(c,im)=>{c.drawImage(im,Mx,945-mi.height*k-hop,mi.width*k,mi.height*k)};cast(x,c=>stand(c,400,945,u2,c=>md(c,tint('men','#1a1206','k'))),-20,30,18,.34);layer(x,60,c=>stand(c,400,945,u2,c=>{c.save();c.translate(-cam.x*4+2,3);md(c,tint('men','#a89a7d','e'));c.restore();md(c,I.men)}))}
 // 주인공들: 벽 그림자 → 바닥 그림자 → 종이
 hero.lay();boss.lay();const both=(c,m)=>{for(const p of[boss,hero])for(const e of p.L)p.put(c,e,m)};
 if(u3>.01){cast(x,c=>stand(c,500,1000,u3,c=>both(c,'flat')),-22,52-cam.x*14,20,.36);cast(x,c=>stand(c,500,1000,u3,c=>both(c,'flat')),62,24-cam.x*7,12,.14);
  for(const p of[boss,hero])layer(x,190,c=>{const q=c.createRadialGradient(p.p.x,0,10,p.p.x,0,190);q.addColorStop(0,'rgba(30,20,5,.42)');q.addColorStop(1,'rgba(30,20,5,0)');c.save();c.translate(0,1000);c.scale(1,.13);c.fillStyle=q;c.fillRect(p.p.x-200,-200,400,400);c.restore()});
  g.save();const B=at(500,1000,170);stand(g,B[0],B[1],u3,c=>{boss.draw(c,150);hero.draw(c,215)});g.restore()}
 // 당기는 탭
 if(op>1.3){const on=st==='wind',Y=1062+duck*52,b=Math.sin(T0*6)*.5+.5;layer(x,330,c=>{c.save();c.translate(300,0);c.fillStyle='rgba(20,14,6,.3)';c.fillRect(-60,1012,138,Y-1000+66);c.fillStyle='#a89a7d';c.fillRect(-67,1006,136,Y-1006+68);c.fillStyle=on?'#ffe95c':'#faf7ee';c.strokeStyle='#14120e';c.lineWidth=4;c.beginPath();c.rect(-68,1003,136,Y-1003+66);c.fill();c.stroke();c.fillStyle='#14120e';c.textAlign='center';c.font='800 34px "Apple SD Gothic Neo",sans-serif';c.fillText('피하기',0,Y+24);c.beginPath();c.moveTo(-18,Y+38);c.lineTo(18,Y+38);c.lineTo(0,Y+56);c.fill();c.fillStyle='#e9e1cd';c.strokeRect(-84,996,168,12);c.fillRect(-84,996,168,12);c.restore();if(on&&duck<.3)arrow(c,425,1070,Math.PI/2,b)})}
 if(st==='miss'){const[fx,fy]=hero.fist,b=Math.sin(T0*6)*.5+.5;layer(x,260,c=>{c.beginPath();c.arc(fx,fy,52+b*8,0,7);c.strokeStyle='#14120e';c.lineWidth=12;c.stroke();c.strokeStyle='#ffe95c';c.lineWidth=6;c.stroke();if(!grab)arrow(c,fx-115,fy,Math.PI,b);if(pull>0){c.fillStyle='#14120e';c.fillRect(fx-62,fy+72,124,20);c.fillStyle=pull>.45?'#ff5340':'#ffe95c';c.fillRect(fx-58,fy+76,116*pull,12)}})}
 for(const p of puffs)layer(x,p.bit?320:290,c=>{c.save();c.translate(p.x,p.y);if(p.bit){c.rotate(p.a);c.scale(1,Math.cos(p.a*2)||.1);c.fillStyle=p.c;c.globalAlpha=clamp((1.5-p.t)*3);c.fillRect(-p.w/2,-p.w/2,p.w,p.w*.8);c.restore();return}
  const u=pop(p.t/.16),f=clamp((.75-p.t)*6);c.rotate(p.a);c.scale(u*f||.001,u*f||.001);if(p.r){const star=(k,col)=>{c.beginPath();for(let i=0;i<22;i++){const q=i*Math.PI/11,m=p.r*k*(i%2?.62:i%4?1:1.25);c.lineTo(Math.cos(q)*m,Math.sin(q)*m)}c.closePath();c.fillStyle=col;c.fill()};c.save();c.translate(12,16);star(1.14,'rgba(20,14,6,.35)');c.restore();star(1.14,'#faf7ee');star(1,'#14120e');star(.9,'#ffe95c')}
  c.textAlign='center';c.textBaseline='middle';c.font=`900 ${p.r?p.r*.72:90}px "Apple SD Gothic Neo",sans-serif`;c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#faf7ee';if(!p.r)c.strokeText(p.txt,0,0);c.fillStyle='#14120e';c.fillText(p.txt,0,4);c.restore()})}
/* ── 손 ── */
let grab=null;const world=e=>[(e.clientX-OX)/S,(e.clientY-OY)/S];
cv.addEventListener('pointerdown',e=>{if(grab)return;const[x,y]=world(e),q=at(...hero.fist,260);cv.setPointerCapture?.(e.pointerId);
 const kind=st==='miss'&&(Math.hypot(x-q[0],y-q[1])<150||(x<560&&y<980))?'arm':x<580&&y>380&&st!=='punch'?'duck':'look';grab={id:e.pointerId,kind,x,y,cx:cam.tx,cy:cam.ty}});
cv.addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id){if(!grab&&e.pointerType==='mouse'){cam.tx=(e.clientX/vw-.5)*-1.5;cam.ty=(e.clientY/vh-.5)*-1}return}const[x,y]=world(e);
 if(grab.kind==='duck')duck=clamp((y-grab.y)/110);else if(grab.kind==='arm'&&st==='miss')pull=clamp((grab.x-x)/190);else if(grab.kind==='look'){cam.tx=clamp(grab.cx+(x-grab.x)/260,-1.3,1.3);cam.ty=clamp(grab.cy+(y-grab.y)/400,-1,1)}});
function punch(){if(st==='miss'&&pull>.08){charge={q:pull,hit:0};set('punch')}pull=0}
function drop(e){if(!grab||e.pointerId!==grab.id)return;const k=grab.kind;grab=null;if(k==='duck')duck=0;if(k==='arm')punch();if(k==='look'){cam.tx=cam.ty=0}}
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',e=>{if(grab?.kind==='arm')pull=0;drop(e)});
addEventListener('keydown',e=>{if(e.key==='ArrowDown'){duck=1;e.preventDefault()}if(e.key==='ArrowLeft'&&st==='miss'){pull=Math.min(1,pull+.14)}});
addEventListener('keyup',e=>{if(e.key==='ArrowDown')duck=0;if(e.key==='ArrowLeft')punch()});
again.onclick=start;addEventListener('resize',fit);document.addEventListener('contextmenu',e=>e.preventDefault());
let last=0;function tick(dt){dt=Math.min(dt,.05);const n=Math.ceil(dt/.008);for(let i=0;i<n;i++)logic(dt/n);const sway=calm||grab?.kind==='look'?0:Math.sin(T0*.8)*.45;cam.x+=(cam.tx+sway-cam.x)*Math.min(1,dt*6);cam.y+=(cam.ty-cam.y)*Math.min(1,dt*6)}
await Promise.all(Object.keys(PAD).map((n)=>new Promise((ok,no)=>{const i=I[n]=new Image();i.onload=ok;i.onerror=no;i.src=`images/puppet/${n}.webp`})));
fit();start();requestAnimationFrame(function f(n){tick(last?(n-last)/1000:0);last=n;render();requestAnimationFrame(f)});
