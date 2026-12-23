// The channel's own 2D drawing code, copied from the video kit (art.js, cast.js, objects.js).
// Do not restyle it here: the site and the videos should keep matching.
// Characters are drawn around (0,0), roughly 200 units tall. Lesson objects are drawn around (OX,OY).
/* eslint-disable */
// Drawing library: every character is drawn around (0,0), roughly 200 units tall.
const TAU=Math.PI*2, OUT=5;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const pop=t=>t<=0?0:t>=1?1:1+Math.pow(2,-9*t)*Math.sin((t*8-.75)*TAU/3)*-1*-1; // elastic out
const hop=(t,d=.5)=>t<0||t>d?0:Math.sin(Math.PI*t/d);
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const RAIN=['#ff4d5e','#ff9a2e','#ffd93b','#4fcf5f','#38b6ff','#5b6cf5','#b05cf0'];
const dk={}; function dark(h,k=.62){const q=h+k;if(dk[q])return dk[q];const n=parseInt(h.slice(1),16);return dk[q]='rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*k)).join(',')+')'}
function lite(h,k=.45){const n=parseInt(h.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*k)).join(',')+')'}
function at(c,x,y,s,r,f){c.save();c.translate(x,y);if(r)c.rotate(r);if(Array.isArray(s))c.scale(s[0],s[1]);else c.scale(s,s);f(c);c.restore()}
function shade(c,col,r=100,y=0){const g=c.createRadialGradient(-r*.35,y-r*.5,r*.08,0,y,r*1.25);g.addColorStop(0,lite(col,.5));g.addColorStop(.45,col);g.addColorStop(1,dark(col,.82));return g}
function draw(c,path,fill,line,w=OUT){c.beginPath();path(c);if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=w;c.strokeStyle=line;c.lineJoin=c.lineCap='round';c.stroke()}}
const E=(x,y,rx,ry=rx,r=0)=>c=>c.ellipse(x,y,rx,ry,r,0,TAU);
const P=s=>{const p=new Path2D(s);return p};
function pth(c,s,fill,line,w=OUT){const p=typeof s=='string'?(PC[s]??=new Path2D(s)):s;if(fill){c.fillStyle=fill;c.fill(p)}if(line){c.lineWidth=w;c.strokeStyle=line;c.lineJoin=c.lineCap='round';c.stroke(p)}}
const PC={};
// shiny eyes, cheeks and a mouth
function face(c,x,y,s,o={}){at(c,x,y,s,0,c=>{
  const g=o.gap??22,b=o.blink||0;
  for(const k of[-1,1]){ if(b>.5||o.joy){draw(c,c=>c.arc(k*g,3,9,Math.PI*1.1,Math.PI*1.9),null,'#33203f',5)}
    else{draw(c,E(k*g,0,11,14),'#33203f');draw(c,E(k*g-3+(o.look||0)*2,-5,4.6,5.4),'#fff');draw(c,E(k*g+4,6,2.3),'#fff')}
    if(o.cheek!==0)draw(c,E(k*(g+14),17,8,5.5),o.cheek||'rgba(255,105,135,.5)')}
  const m=o.mouth??.6; if(o.nomouth)return;
  grin(c,0,13,12,m*.8,'#5a2036',1.1);
})}
const blink=(t,i=0)=>((t+rnd(i)*3)%3.1)<.13?1:0;
const A={};
A.elephant=(c,t,o={})=>{const B='#74c3f7',L=dark(B,.6),m=o.mouth??.5,wave=o.wave?Math.sin(t*9)*.28-2.1:-.15,ear=Math.sin(t*3.2)*.07+(o.joy?Math.sin(t*14)*.1:0);
  for(const k of[-1,1])at(c,k*34,84,1,0,c=>{draw(c,E(0,0,27,21),shade(c,B,30),L);for(const j of[-1,0,1])draw(c,E(j*13,13,5,4),'#fff')});
  at(c,-46,34,1,.55+(o.joy?1.3+Math.sin(t*12)*.2:0),c=>{draw(c,E(0,24,15,28),shade(c,B,34,20),L)});
  draw(c,E(0,44,55,50),shade(c,B,60,40),L);draw(c,E(0,54,36,35),'#d5efff');
  at(c,46,30,1,o.joy?-1.85+Math.sin(t*12+1)*.2:wave<-1?wave:-.55,c=>{draw(c,E(0,24,15,28),shade(c,B,34,20),L)});
  for(const k of[-1,1])at(c,k*52,-46,[k,1],ear,c=>{pth(c,'M-8,-34 C34,-74 92,-46 84,6 C78,46 26,52 -4,24 Z',shade(c,B,80),L);pth(c,'M6,-22 C34,-50 72,-32 66,4 C62,30 28,36 8,16 Z','#ffb3cf')});
  draw(c,E(0,-42,66,60),shade(c,B,70,-46),L);
  pth(c,'M-14,-98 Q-10,-122 2,-101 Q12,-122 16,-98',B,L,4.5);
  // mouth sits under the trunk
  c.save();c.beginPath();c.ellipse(18,-6,13,4+13*m,.1,0,TAU);c.fillStyle='#8c1f3c';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();c.clip();draw(c,E(18,5+8*m,9,6),'#ff7d92');c.restore();
  const s=Math.sin(t*2.4)*7,up=o.trunk||0,tx=lerp(-26+s,-104,up),ty=lerp(30,-6,up);
  for(const[w,col]of[[33,L],[24,B]]){c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(2,0,lerp(-4,-52,up),lerp(28,46,up),tx,ty);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke()}
  for(const j of[.35,.55,.75]){const x=lerp(0,tx,j*j),y=lerp(-30,ty,j)+(up*30*Math.sin(j*3));draw(c,c=>{c.moveTo(x-7,y);c.lineTo(x+7,y+1)},null,dark(B,.78),3)}
  face(c,0,-52,1.12,{gap:29,blink:o.blink??blink(t),nomouth:1,joy:o.joy&&0});
  at(c,0,6,1,0,c=>{});
};
A.parrot=(c,t,o)=>{const G=['#41c95b','#ff5a5f'][o.i%2],L=dark(G,.55),f=o.joy?Math.sin(t*22)*.5-.6:Math.sin(t*3+o.i)*.08;
  pth(c,'M-16,58 L-22,104 L0,90 L20,106 L16,58 Z',o.i%2?'#ffb02e':'#2f9ff0',L);
  draw(c,E(0,14,50,60),shade(c,G,60,10),L);draw(c,E(0,30,31,38),'#fff3a8');
  for(const k of[-1,1])at(c,k*42,2,[k,1],-.2+f,c=>{pth(c,'M0,-18 C36,-8 40,40 10,64 C-6,44 -10,4 0,-18Z',shade(c,o.i%2?'#ffb02e':'#2f9ff0',50,20),L)});
  draw(c,E(0,-44,46,42),shade(c,G,50,-46),L);pth(c,'M-10,-84 Q-22,-112 0,-96 Q10,-118 14,-84',G,L);
  face(c,0,-50,1,{gap:23,blink:blink(t,o.i),nomouth:1});
  pth(c,'M-15,-36 Q0,-52 15,-36 Q14,-14 0,-8 Q-14,-14 -15,-36Z','#ffb02e','#a35a00',4);
  for(const k of[-1,1])draw(c,E(k*16,74,12,7),'#ffb02e','#a35a00',4)};
A.mango=(c,t,o)=>{const L='#b55a00';pth(c,'M10,-66 Q14,-90 30,-98',null,'#7a4a1e',9);pth(c,'M20,-84 C44,-112 82,-100 88,-78 C64,-66 38,-68 20,-84Z','#4fbf50','#22702a');
  const g=c.createLinearGradient(-60,-60,60,80);g.addColorStop(0,'#ff7a45');g.addColorStop(.4,'#ffb52e');g.addColorStop(1,'#ffd93b');
  pth(c,'M10,-72 C62,-78 88,-26 72,24 C58,70 12,92 -28,80 C-74,66 -80,14 -56,-24 C-40,-52 -20,-68 10,-72Z',g,L);
  at(c,-34,-20,1,.6,c=>draw(c,E(0,0,10,24),'rgba(255,255,255,.55)'));face(c,8,8,1.15,{blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.butterfly=(c,t,o)=>{const W=['#ff7ac0','#8f7bff','#38b6ff','#ff9a2e'][o.i%4],L=dark(W,.55),f=.72+.28*Math.sin(t*(o.joy?20:9)+o.i);
  for(const k of[-1,1])at(c,0,0,[k*f,1],0,c=>{pth(c,'M6,-8 C24,-88 104,-92 100,-38 C98,-4 50,10 6,6Z',shade(c,W,100,-20),L);pth(c,'M6,4 C50,4 88,26 72,62 C54,92 16,62 6,14Z',lite(W,.25),L);draw(c,E(64,-44,17,14),'#fff6a8');draw(c,E(46,40,12),'#fff6a8')});
  for(const k of[-1,1]){pth(c,k<0?'M-6,-56 Q-18,-86 -32,-88':'M6,-56 Q18,-86 32,-88',null,'#5b3a6e',5);draw(c,E(k*33,-88,6),'#5b3a6e')}
  draw(c,E(0,24,14,46),'#7d549c','#4a2c63');draw(c,E(0,-34,29,27),shade(c,'#ffd3a8',34,-36),'#a8683f');face(c,0,-37,.68,{gap:16,blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.star=(c,t,o)=>{const p=new Path2D();for(let i=0;i<10;i++){const r=i%2?50:98,a=-Math.PI/2+i*Math.PI/5;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();
  c.lineJoin='round';c.lineWidth=34;c.strokeStyle='#d98500';c.stroke(p);c.lineWidth=25;c.strokeStyle='#ffd22e';c.stroke(p);c.fillStyle=shade(c,'#ffd22e',90);c.fill(p);
  at(c,-20,-52,1,.4,c=>draw(c,E(0,0,8,18),'rgba(255,255,255,.7)'));face(c,0,2,1.2,{gap:21,blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.fish=(c,t,o)=>{const F=['#ff8a3d','#ff6fae','#ffd23b','#4fd0c0','#9a7bff','#ff5a5f'][o.i%6],L=dark(F,.55),w=Math.sin(t*(o.joy?18:7)+o.i)*.25;
  at(c,62,0,1,w,c=>pth(c,'M-8,0 C20,-52 48,-52 44,-38 C36,-12 36,12 44,38 C48,52 20,52 -8,0Z',lite(F,.2),L));
  pth(c,'M-24,-48 C-6,-88 38,-76 36,-44Z',lite(F,.2),L);pth(c,'M-4,50 Q14,78 32,70 L28,42Z',lite(F,.2),L);
  draw(c,E(-8,0,76,54),shade(c,F,80),L);c.save();c.beginPath();c.ellipse(-8,0,73,51,0,0,TAU);c.clip();for(const x of[22,50])draw(c,c=>c.ellipse(x+34,0,40,62,0,Math.PI*.6,Math.PI*1.4),null,'rgba(255,255,255,.65)',9);c.restore();
  at(c,14,12,1,w*1.4,c=>pth(c,'M0,0 Q26,4 28,24 Q8,26 0,0Z',lite(F,.3),L,4));face(c,-36,-6,1,{gap:18,blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.balloon=(c,t,o)=>{const B=RAIN[o.i%7],L=dark(B,.6);c.beginPath();c.moveTo(0,64);c.bezierCurveTo(Math.sin(t*2+o.i)*22,92,-Math.sin(t*2+o.i)*22,116,0,146);c.lineWidth=4;c.strokeStyle='#8a7a9c';c.stroke();
  pth(c,'M-11,78 L0,60 L11,78Z',B,L);pth(c,'M0,64 C-40,50 -70,14 -66,-28 C-62,-70 -32,-92 0,-92 C32,-92 62,-70 66,-28 C70,14 40,50 0,64Z',shade(c,B,88,-20),L);
  at(c,-32,-54,1,.6,c=>draw(c,E(0,0,10,22),'rgba(255,255,255,.75)'));face(c,0,-18,1.1,{blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.flower=(c,t,o)=>{const F=['#ff6fae','#ff9a2e','#b05cf0','#ff5a5f'][o.i%4],L=dark(F,.6),s=Math.sin(t*2+o.i)*.06;
  at(c,0,108,1,s,c=>{pth(c,'M0,0 Q-6,-50 0,-96',null,'#2f8f3c',13);pth(c,'M-2,-26 C-40,-54 -58,-30 -56,-18 C-36,-6 -14,-10 -2,-26Z','#53c75c','#2f8f3c',4);pth(c,'M0,-34 C36,-62 56,-40 54,-26 C36,-14 14,-18 0,-34Z','#53c75c','#2f8f3c',4);
  at(c,0,-134,1,o.joy?Math.sin(t*8)*.2:0,c=>{for(let i=0;i<8;i++)at(c,0,0,1,i*TAU/8,c=>draw(c,E(0,-44,23,31),shade(c,F,50,-44),L,4.5));draw(c,E(0,0,38),shade(c,'#ffd93b',42),'#c98500');face(c,0,-4,.82,{gap:17,blink:blink(t,o.i),mouth:o.joy?1:.6})})})};
A.duck=(c,t,o)=>{const D='#ffdc3d',L='#c08a00',f=o.joy?Math.sin(t*20)*.4-.5:Math.sin(t*3+o.i)*.06;
  pth(c,'M-66,18 C-74,74 -34,88 6,86 C58,84 92,48 92,2 C74,22 52,20 30,14Z',shade(c,D,90,30),L);
  at(c,22,34,1,f,c=>pth(c,'M-22,-10 C4,-26 40,-14 52,-22 C54,20 20,36 -8,28 C-24,20 -28,4 -22,-10Z',lite(D,.35),L));
  draw(c,E(-26,-26,50,47),shade(c,D,56,-28),L);pth(c,'M-32,-70 Q-34,-94 -20,-84 Q-12,-96 -10,-70',D,L);
  face(c,-30,-34,1,{gap:22,blink:blink(t,o.i),nomouth:1});const m=o.joy?10:5;pth(c,`M-50,-14 Q-30,-26 -10,-14 Q-16,${-4+m} -30,${-4+m} Q-44,${-4+m} -50,-14Z`,'#ff8a2e','#a34a00',4);pth(c,'M-48,-13 Q-30,-8 -12,-13',null,'#a34a00',3)};
A.kite=(c,t,o)=>{const a=RAIN[o.i%7],b=RAIN[(o.i+3)%7],L=dark(a,.55);
  c.beginPath();c.moveTo(0,84);const w=k=>Math.sin(t*5-k*1.3+o.i)*13;c.bezierCurveTo(w(0)+8,104,w(1)-8,124,w(2),146);c.lineWidth=5;c.strokeStyle='#7a5a8c';c.stroke();
  for(const[k,y]of[[1,112],[2,138]])at(c,w(k)*.7,y,1,w(k)*.03,c=>pth(c,'M0,0 L-15,-9 L-15,9 L15,-9 L15,9Z',RAIN[(o.i+k*2)%7],L,3));
  pth(c,'M0,-94 L70,-14 L0,88 L-70,-14Z',a,L,13);pth(c,'M0,-94 L70,-14 L0,-14Z M0,-14 L0,88 L-70,-14Z',b);pth(c,'M0,-94 L0,88 M-70,-14 L70,-14',null,'rgba(255,255,255,.75)',4);
  pth(c,'M0,-94 L70,-14 L0,88 L-70,-14Z',null,L,5);draw(c,E(0,-10,37,33),'rgba(255,255,255,.93)');face(c,0,-16,.95,{gap:18,blink:blink(t,o.i),mouth:o.joy?1:.6})};
A.key=(c,t,o)=>{const K='#ffc52e',L='#a86a00';pth(c,'M-13,10 L13,10 L13,56 L44,56 L44,72 L13,72 L13,82 L36,82 L36,98 L-1,104 L-13,96Z',shade(c,K,100,50),L);
  for(const[x,y]of[[-34,-52],[34,-52],[0,-14]])draw(c,E(x,y,40),shade(c,K,60),L);draw(c,E(0,-42,42),shade(c,K,50,-42));at(c,-44,-68,1,.7,c=>draw(c,E(0,0,8,16),'rgba(255,255,255,.75)'));face(c,0,-44,1.15,{gap:24,blink:blink(t,1),mouth:o.joy?1:.6})};
A.kitten=(c,t,o)=>{const K='#ffb066',L='#9c5a22';c.beginPath();c.moveTo(44,74);c.bezierCurveTo(100,76,96+Math.sin(t*3)*12,20,80+Math.sin(t*3)*14,-2);c.lineWidth=27;c.strokeStyle=L;c.lineCap='round';c.stroke();c.lineWidth=18;c.strokeStyle=K;c.stroke();
  draw(c,E(0,58,50,46),shade(c,K,56,50),L);draw(c,E(0,66,29,31),'#fff2e0');for(const k of[-1,1])draw(c,E(k*24,96,18,12),'#fff2e0',L,4);
  for(const k of[-1,1])at(c,k*40,-66,[k,1],Math.sin(t*4)*.05,c=>{pth(c,'M-26,10 Q0,-52 20,-44 Q34,-20 24,28Z',K,L);pth(c,'M-8,4 Q4,-28 14,-26 Q22,-10 14,18Z','#ff9db5')});
  draw(c,E(0,-28,66,55),shade(c,K,70,-32),L);for(const x of[-16,0,16])pth(c,`M${x},${-80+Math.abs(x)*.12} L${x*.8},-60`,null,'#e0813a',7);
  draw(c,E(0,-8,26,17),'#fff2e0');for(const k of[-1,1])for(const j of[-1,1])pth(c,`M${k*40},${-10+j*5} L${k*76},${-12+j*11}`,null,L,3);
  face(c,0,-30,1.2,{gap:27,blink:blink(t,2),mouth:o.joy?1:.5});pth(c,'M-7,-19 L7,-19 L0,-11Z','#ff6f91','#a33a57',2.5)};
A.banana=(c,t,o)=>{const L='#a87800';pth(c,'M52,-96 L70,-100 L74,-70 C96,10 40,96 -52,86 Q-78,80 -72,60 C-10,56 34,0 46,-68Z',shade(c,'#ffde3b',110),L);pth(c,'M52,-96 L70,-100 L73,-76 L48,-74Z','#8a6a2a','#5f4510',4);pth(c,'M-52,86 Q-78,80 -72,60 Q-56,64 -52,86Z','#8a6a2a','#5f4510',4);
  pth(c,'M60,-52 C70,10 26,66 -34,72',null,'rgba(200,140,0,.4)',5);at(c,34,18,1,-.55,c=>face(c,0,0,.98,{gap:16,blink:blink(t,1),mouth:o.joy?1:.6}))};
A.lotus=(c,t,o)=>{const F='#ff86bd',L='#b0386f',b=Math.sin(t*2)*.03;draw(c,E(0,78,104,22),'#44b864','#1f7a3a');
  for(const[a,s,q]of[[1.15,.95,.1],[-1.15,.95,.1],[.78,1.05,.25],[-.78,1.05,.25],[.4,1.1,.4],[-.4,1.1,.4]])at(c,0,70,[s,s],a+b*Math.sign(a),c=>pth(c,'M0,0 C-44,-40 -34,-104 0,-140 C34,-104 44,-40 0,0Z',lite(F,q*.7),L));
  at(c,0,74,1.05,0,c=>pth(c,'M0,0 C-54,-36 -40,-106 0,-140 C40,-106 54,-36 0,0Z',shade(c,'#ffa6cf',90,-70),L));face(c,0,8,1.05,{gap:17,blink:blink(t,1),mouth:o.joy?1:.6})};
A.turtle=(c,t,o)=>{const G='#8ed65a',L='#3f7a22',w=Math.sin(t*6)*6*(o.joy?1.6:.6);
  pth(c,'M86,54 L112,62 L84,72Z',G,L);for(const[x,d]of[[-34,w],[50,-w]])draw(c,E(x+d,74,21,20),shade(c,G,24,70),L);
  pth(c,'M-58,58 C-58,-30 0,-62 34,-56 C80,-50 98,6 96,58 Q20,80 -58,58Z',shade(c,'#e08a3c',100,0),'#7a3f10');
  pth(c,'M-6,-6 L26,-22 L54,-4 L48,28 L6,30Z M-6,-6 L-38,-14 M26,-22 L30,-54 M54,-4 L84,-14 M48,28 L62,66 M6,30 L-8,64',null,'#7a3f10',4.5);pth(c,'M-60,56 Q20,82 98,56',null,'#ffd98a',9);
  draw(c,E(-64,-14+Math.sin(t*3)*3,44,42),shade(c,G,50,-16),L);face(c,-68,-20+Math.sin(t*3)*3,.98,{gap:20,blink:blink(t,3),mouth:o.joy?1:.6})};
// Golu, Miku, the cart with the magic box, and two guests. Drawn around (0,0), feet near y=104.
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
// value track: [[time,value],...] eases into each value over `d` seconds before... starting at its time
function track(t,keys,d=.4){let v=keys[0][1];for(let i=1;i<keys.length;i++){const k=smooth((t-keys[i][0])/d);if(k<=0)break;v=mix(v,keys[i][1],k)}return v}
function limb(c,s,h,w,col,line,bend=1){const mx=(s[0]+h[0])/2,my=(s[1]+h[1])/2,dx=h[0]-s[0],dy=h[1]-s[1],l=Math.hypot(dx,dy)||1,b=Math.max(0,62-l)*.55*bend,px=mx+dy/l*b,py=my-dx/l*b;
  for(const[W,C_]of[[w+8,line],[w,col]]){c.beginPath();c.moveTo(...s);c.quadraticCurveTo(px,py,...h);c.lineWidth=W;c.strokeStyle=C_;c.lineCap='round';c.stroke()}}
function tube(c,p,r0,r1,col,line){const n=22,q=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;q.push([0,1].map(k=>v*v*v*p[0][k]+3*v*v*u*p[1][k]+3*v*u*u*p[2][k]+u*u*u*p[3][k]).concat(lerp(r0,r1,u)))}
  for(const[e,C_]of[[4,line],[0,col]]){for(const[x,y,r]of q)draw(c,E(x,y,r+e),C_)}return q}
// Soft cartoon eye: no ring round it, a big iris, an upper lash line and a lid that really closes.
const lidAt=(t,i=0)=>{const p=(t+rnd(i)*3)%3.7;return p<.24?Math.sin(Math.PI*p/.24):0};
function eye(c,x,y,rx,ry,iris,o,k){const m=o.eyes||'open',L=o.lash||'#2b2138';
  if(m=='joy'){draw(c,c=>{c.moveTo(x-rx,y+5);c.quadraticCurveTo(x,y-ry*.95,x+rx,y+5)},null,L,5);return}
  if(m=='sour'){draw(c,c=>{c.moveTo(x-k*10,y-8);c.quadraticCurveTo(x+k*4,y-3,x+k*8,y);c.quadraticCurveTo(x+k*4,y+3,x-k*10,y+8)},null,L,5);return}
  const g=m=='wide'?1.1:1,RX=rx*g,RY=ry*g,[lx,ly]=o.look||[0,0],lid=Math.max(o.lid||0,0),top=-RY-2+lid*2*RY;
  if(lid>.86){draw(c,c=>{c.moveTo(x-RX,y+3);c.quadraticCurveTo(x,y+RY*.62,x+RX,y+3)},null,L,4.5);return}
  c.save();c.beginPath();c.ellipse(x,y,RX,RY,0,0,TAU);c.clip();c.fillStyle='#fff';c.fillRect(x-RX,y-RY,2*RX,2*RY);
  const X=x+lx*RX*.2-k*RX*.06,Y=y+ly*RY*.16+RY*.06,R=RX*.86,Q=RY*.8,G=c.createLinearGradient(0,Y-Q,0,Y+Q);G.addColorStop(0,iris[0]);G.addColorStop(1,iris[1]);draw(c,E(X,Y,R,Q),G);
  draw(c,E(X,Y-Q*.06,R*.64,Q*.66),'#1a1420');draw(c,E(X-R*.3,Y-Q*.4,R*.32,Q*.3),'#fff');draw(c,E(X+R*.34,Y+Q*.42,R*.15,Q*.13),'rgba(255,255,255,.85)');
  c.fillStyle='rgba(40,40,90,.13)';c.fillRect(x-RX,y-RY,2*RX,lid*2*RY+RY*.3);
  c.beginPath();c.moveTo(x-RX-3,y-RY-4);c.lineTo(x+RX+3,y-RY-4);c.lineTo(x+RX+3,y+top);c.quadraticCurveTo(x,y+top-RY*.28*(1-lid*2),x-RX-3,y+top);c.fillStyle=o.skin;c.fill();c.restore();
  if(lid>.05)draw(c,c=>c.ellipse(x,y,RX,RY,0,Math.PI,TAU),null,o.skin,4);
  // lash line follows the lid, a little heavier at the outer corner
  const q=clamp(1-(top+RY)/RY*.9,-1,1),w=RX*Math.sqrt(Math.max(.2,1-((y+top-y)/RY)**2*.35));
  draw(c,c=>c.ellipse(x,y,RX,RY,0,Math.PI*1.1,Math.PI*1.9),null,lid<.25?L:'rgba(0,0,0,0)',4);if(lid>=.25)draw(c,c=>{c.moveTo(x-w,y+top);c.quadraticCurveTo(x,y+top-RY*.28*(1-lid*2),x+w,y+top)},null,L,4)}
function grin(c,x,y,w,m,line='#7a2740',h=1.35){m=clamp(m);const D=8+w*h*m,shape=()=>{c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+7,x+w,y);c.bezierCurveTo(x+w*.95,y+D*.8,x+w*.45,y+D,x,y+D);c.bezierCurveTo(x-w*.45,y+D,x-w*.95,y+D*.8,x-w,y);c.closePath()};
  shape();c.fillStyle='#8c1f3c';c.fill();c.save();c.clip();if(m>.2)draw(c,E(x,y+D+w*.12,w*.62,w*.5),'#ff8a9c');c.restore();shape();c.lineWidth=3.5;c.strokeStyle=line;c.lineJoin='round';c.stroke()}
const feet=(o,t)=>{const r=o.run||0,a=t*17;return[-1,1].map(k=>({x:k*32+r*Math.sin(a+(k>0?Math.PI:0))*20,y:88-r*Math.max(0,Math.cos(a+(k>0?Math.PI:0)))*22}))};
const HANDS={rest:[-60,66,60,66],up:[-84,-34,84,-34],wave:[-60,66,92,-40],namaste:[-7,34,7,34],point:[-60,66,104,2],ear:[-60,66,74,-26],hold:[-34,52,34,52],hug:[-30,36,30,36],chin:[-60,66,26,22]};
function golu(c,t,o={}){const B='#6cc4fb',L='#2f79ad',h=o.hands||HANDS.rest,F=feet(o,t),bob=o.run?-Math.abs(Math.sin(t*17))*8*o.run:Math.sin(t*2.6)*1.6;
  F.forEach(f=>{draw(c,E(f.x,f.y,27,20),shade(c,B,30,f.y),L,4);for(const j of[-1,0,1])draw(c,E(f.x+j*13,f.y+10,5,4),'#ffc1d9')});
  c.save();c.translate(0,bob);
  pth(c,'M44,62 Q74,60 76,42',null,L,7);draw(c,E(77,39,6,8),'#4a9fd6');
  draw(c,E(0,44,53,50),shade(c,B,60,40),L,4);draw(c,E(0,54,35,34),'#cfeaff');
  c.rotate(o.tilt||0);const e=Math.sin(t*2.7)*.06+(o.flap||0)*Math.sin(t*15)*.13;
  for(const k of[-1,1])at(c,k*50,-50,[k,1],e,c=>{pth(c,'M-8,-34 C20,-84 96,-66 92,0 C88,46 30,58 -4,26 Z',shade(c,B,86),L,4);pth(c,'M8,-24 C28,-58 76,-46 73,0 C70,30 32,38 10,18 Z','#ff9ec6')});
  draw(c,E(0,-46,67,61),shade(c,B,72,-50),L,4);
  pth(c,'M-12,-103 Q-20,-126 -2,-112 Q2,-134 9,-112 Q24,-124 15,-103Z','#52b0ec',L,3.5);
  for(const k of[-1,1])draw(c,E(k*46,-26,12,8),'rgba(255,120,165,.55)');
  if(o.eyes=='sour')pth(c,'M-32,-4 q7,-9 14,0 q7,9 14,0',null,'#4a2238',5);else grin(c,-16,-17,16,o.mouth??.45,'#7a2740',1.05);
  for(const k of[-1,1]){eye(c,k*29,-56,13,16.5,['#1d4f8c','#4aa3e8'],{...o,lash:'#23486b',skin:'#7ccbfc'},k);const by=-88-(o.eyes=='wide'?7:0)+(o.eyes=='sour'?8:0);pth(c,`M${k*19},${by+(o.eyes=='sour'?5:0)} Q${k*29},${by-7} ${k*41},${by+4}`,null,L,4.5)}
  const s=Math.sin(t*2.1)*3,T0=[62+s,-24-s],tg=o.trunk||T0,up=clamp((T0[1]-tg[1])/90),P=[[5,-32],[4,10],[lerp(48,tg[0]*.75,up),lerp(18,-8,up)],tg];
  const q=tube(c,P,15,9.5,B,L);for(const i of[5,8,11,14,17]){const[x,y,r]=q[i],[x2,y2]=q[i+1],a=Math.atan2(y2-y,x2-x)+Math.PI/2;draw(c,c=>{c.moveTo(x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75);c.lineTo(x-Math.cos(a)*r*.1,y-Math.sin(a)*r*.1)},null,'#4a9fd6',3)}
  draw(c,E(tg[0],tg[1],5.5,4.5),'#ff9ec6');
  if(o.specs)at(c,0,-56,o.specs,0,c=>specs(c,29,22));
  limb(c,[-43,24],h.slice(0,2),23,B,L,-1);if(o.front)o.front(c);limb(c,[43,24],h.slice(2),23,B,L,1);
  c.restore()}
function specs(c,g,r){for(const k of[-1,1]){draw(c,E(k*g,0,r),'rgba(190,240,255,.28)',k<0?'#f0429c':'#ff9a1f',7);pth(c,new Path2D(`M${k*g-r*.45},${-r*.1} Q${k*g-r*.35},${-r*.5} ${k*g},${-r*.6}`),null,'rgba(255,255,255,.9)',4);draw(c,c=>{c.moveTo(k*(g+r),-2);c.lineTo(k*(g+r+16),-9)},null,'#7b4be0',6)}draw(c,c=>{c.moveTo(-(g-r)-2,-4);c.quadraticCurveTo(0,-12,g-r+2,-4)},null,'#7b4be0',7)}
function miku(c,t,o={}){const K='#33323f',L='#1d1c27',WL='#8d93a8',h=o.hands||HANDS.rest,F=feet(o,t),bob=o.run?-Math.abs(Math.sin(t*17+1))*8*o.run:Math.sin(t*2.6+1)*1.6;
  const kd='#4b4a5c';F.forEach((f,i)=>{const lift=i==1?(o.lift||0):0;at(c,f.x+lift*16,f.y-lift*30,1,-lift*.5,c=>{draw(c,E(0,0,28,21),shade(c,kd,30),L,4);draw(c,E(0,6,12,8),'#ffb3cf');for(const j of[-1,0,1])draw(c,E(j*11,-7,4.5,4),'#ffb3cf')})});
  c.save();c.translate(0,bob);
  draw(c,E(0,44,52,50),shade(c,'#ffffff',90,60),WL,4);c.save();c.beginPath();c.ellipse(0,44,50,48,0,0,TAU);c.clip();draw(c,E(0,2,62,28),K);c.restore();
  c.rotate(o.tilt||0);
  for(const k of[-1,1]){draw(c,E(k*50,-92,24,23),shade(c,kd,28,-92),L,4);draw(c,E(k*50,-89,12,12),'#6b6980')}
  draw(c,E(0,-44,71,59),'#fff',WL,4);const g=c.createRadialGradient(-18,-72,10,0,-44,78);g.addColorStop(.55,'rgba(210,216,235,0)');g.addColorStop(1,'rgba(190,198,225,.75)');draw(c,E(0,-44,69,57),g);
  for(const k of[-1,1]){draw(c,E(k*28,-47,20.5,26,-k*.42),K);draw(c,E(k*50,-20,12,8),'rgba(255,120,150,.55)')}
  for(const k of[-1,1])eye(c,k*26,-49,12.5,15,['#4a2a14','#a8672f'],{...o,lash:o.eyes=='joy'||o.eyes=='sour'||(o.lid||0)>.25?'#fff':'#1d1c27',skin:K},k);
  grin(c,0,-20,15,o.mouth??.45,'#7a2740',1.05);draw(c,E(0,-27,9,6.5),L);draw(c,E(-2.5,-29,3,1.8),'rgba(255,255,255,.7)');
  limb(c,[-43,22],h.slice(0,2),24,K,L,-1);if(o.front)o.front(c);limb(c,[43,22],h.slice(2),24,K,L,1);
  c.restore()}
// wooden cart (the small platform) with the treasure box
function cart(c,t,o){const op=o.open||0,r=o.roll||0;
  for(const x of[-78,78])at(c,x,84,1,r,c=>{draw(c,E(0,0,25),'#c98a4a','#6e431c',5);draw(c,E(0,0,8),'#ffd34d','#6e431c',3);for(let i=0;i<4;i++)at(c,0,0,1,i*Math.PI/4,c=>draw(c,c=>{c.moveTo(-20,0);c.lineTo(20,0)},null,'#8d5a2a',3.5));draw(c,E(0,0,8),'#ffd34d','#6e431c',3)});
  pth(c,'M-122,46 Q-122,40 -114,40 L114,40 Q122,40 122,46 L118,66 Q117,72 110,72 L-110,72 Q-117,72 -118,66Z','#d89a58','#7d4c20',5);pth(c,'M-100,56 L-30,56 M10,58 L70,58',null,'#b87a3c',4);
  at(c,0,40,[1+(o.sq||0),1-(o.sq||0)],o.rot||0,c=>{
    if(op>.02){c.save();c.globalAlpha=Math.min(1,op*1.4);const g=c.createRadialGradient(0,-86,6,0,-96,190);g.addColorStop(0,'rgba(255,240,150,.95)');g.addColorStop(.4,'rgba(255,215,90,.4)');g.addColorStop(1,'rgba(255,215,90,0)');draw(c,E(0,-96,190),g);c.restore()}
    // lid swings back about its rear edge
    at(c,0,-84,[1,1-op*.55],0,c=>{c.translate(0,-op*26);if(op>.05)pth(c,'M-88,0 L88,0 L80,26 L-80,26Z','#5b2a86','#4a1f6e',4);const g=c.createLinearGradient(0,-60,0,0);g.addColorStop(0,'#ff8ac4');g.addColorStop(1,'#e23f92');pth(c,'M-92,0 C-92,-56 -60,-64 0,-64 C60,-64 92,-56 92,0Z',g,'#8d1f58',5);for(const x of[-52,52])pth(c,`M${x-9},-1 C${x-9},-40 ${x*.92-8},-58 ${x*.9-6},-60 L${x*.9+8},-60 C${x*.92+10},-52 ${x+9},-34 ${x+9},-1Z`,'#ffd34d','#b57b00',3)});
    const g=c.createLinearGradient(0,-84,0,0);g.addColorStop(0,'#9b5cf6');g.addColorStop(1,'#6a35cf');pth(c,'M-90,-84 L90,-84 L84,-6 Q83,0 76,0 L-76,0 Q-83,0 -84,-6Z',g,'#43208c',5);
    for(const x of[-52,52])pth(c,`M${x-9},-82 L${x+9},-82 L${x*.96+9},-2 L${x*.96-9},-2Z`,'#ffd34d','#b57b00',3);pth(c,'M-90,-84 L90,-84 L89,-68 L-89,-68Z','#ffd34d','#b57b00',3);
    for(const[x,y,q]of[[-26,-34,'#ff6fae'],[26,-34,'#4fd0ff']])draw(c,E(x,y,8),q,'#43208c',3);
    at(c,0,-54,1,0,c=>{const p=new Path2D();for(let i=0;i<10;i++){const r=i%2?9:19,a=-Math.PI/2+i*Math.PI/5;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();pth(c,p,'#fff3a8','#b57b00',4)})})}
const SK='#f1b98a',SKL='#a5673a';
function person(c,t,o){ // head only: eyes, smile, cheeks
  draw(c,E(0,0,44,42),shade(c,SK,50,0),SKL,4);for(const k of[-1,1]){draw(c,E(k*44,4,8,10),SK,SKL,3.5);draw(c,E(k*27,13,8,5.5),'rgba(255,100,110,.45)');if(o.joy)draw(c,c=>c.arc(k*16,2,8,Math.PI*1.1,Math.PI*1.9),null,'#33203f',4.5);else{draw(c,E(k*16,-2,7,blink(t,4)?1.5:9),'#33203f');if(!blink(t,4))draw(c,E(k*16-2,-6,2.8,3.2),'#fff')}pth(c,`M${k*8},${-18} Q${k*16},${-24} ${k*25},${-18}`,null,o.brow||'#33203f',4)}
  draw(c,c=>{c.moveTo(-3,7);c.quadraticCurveTo(0,11,3,7)},null,SKL,3.5)}
function rishi(c,t,o){const S='#ff9a2e',L='#b35400',w=o.wave||0;
  draw(c,E(0,96,112,18),'#c9803f','#7d4c20',4);
  pth(c,'M-100,86 C-104,54 -50,44 0,52 C50,44 104,54 100,86 C70,104 -70,104 -100,86Z',shade(c,S,100,60),L,4);pth(c,'M-74,88 Q-20,66 20,90 M74,88 Q30,68 0,80',null,L,3.5);for(const k of[-1,1])draw(c,E(k*30,90,19,9),SK,SKL,3.5);
  pth(c,'M-46,60 C-52,10 -30,-14 0,-14 C30,-14 52,10 46,60Z',shade(c,SK,60,20),SKL,4);pth(c,'M-38,2 C-10,20 30,40 47,62 L22,64 C0,50 -30,34 -46,30Z',S,L,4);
  for(let i=0;i<9;i++){const a=.35+i*.305;draw(c,E(Math.cos(a)*36,Math.sin(a)*32+2,5),'#8a4b22','#5a2c10',2)}
  limb(c,[-42,10],[-66,62],19,SK,SKL,-1);limb(c,[42,10],mix([64,62],[86,-34+Math.sin(t*8)*0],w).map((v,i)=>i==0?v+Math.sin(t*8)*9*w:v),19,SK,SKL,1);
  at(c,0,-52+Math.sin(t*2)*1.5,1,Math.sin(t*1.6)*.03,c=>{draw(c,E(0,-52,19,17),'#f4f4fa','#a9adc2',4);pth(c,'M-14,-40 Q0,-34 14,-40',null,S,7);pth(c,'M-50,4 C-56,-40 -30,-50 0,-50 C30,-50 56,-40 50,4 L40,-10 C20,-34 -20,-34 -40,-10Z','#f4f4fa','#a9adc2',4);person(c,t,{joy:w>.5,brow:'#dcdfeb'});
    pth(c,'M-43,8 C-50,60 -20,92 0,98 C20,92 50,60 43,8 C32,26 16,20 0,20 C-16,20 -32,26 -43,8Z','#fbfbff','#a9adc2',4);pth(c,'M-18,40 Q-14,62 -6,76 M18,40 Q14,62 6,76',null,'#d5d8e6',3.5);pth(c,'M-24,20 C-14,10 -4,14 0,18 C4,14 14,10 24,20 C12,28 4,24 0,22 C-4,24 -12,28 -24,20Z','#fff','#a9adc2',3);
    draw(c,c=>c.arc(0,29,8,.15,Math.PI-.15),'#c2455a');pth(c,'M-4,-34 L-3,-20 Q0,-16 3,-20 L4,-34',null,'#e23030',4)})}
function aurat(c,t,o){const w=o.wave||0,b=Math.abs(Math.sin(t*7))*4*(o.walk||0);c.save();c.translate(0,-b);
  for(const k of[-1,1])draw(c,E(k*18+(o.walk||0)*Math.sin(t*7)*k*6,150,16,8),SK,SKL,3.5);
  const s=Math.sin(t*2.4)*4;pth(c,new Path2D(`M-28,34 C-44,80 -72,120 ${-82+s},144 Q0,166 ${82+s},144 C72,120 44,80 28,34Z`),shade(c,'#f0429c',110,80),'#9c1a5c',4);
  pth(c,new Path2D(`M${-79+s*.9},132 Q0,154 ${79+s*.9},132`),null,'#ffd34d',9);for(let i=0;i<7;i++)draw(c,E(-54+i*18,112+Math.sin(i*.52)*5,4.5),'#ffd34d');
  pth(c,'M-32,40 C-40,4 -30,-10 0,-10 C30,-10 40,4 32,40 Q0,50 -32,40Z',shade(c,'#19b3a6',44,10),'#0b6a62',4);
  pth(c,'M-34,-2 C-6,8 24,26 34,42 L30,62 C10,40 -20,24 -38,20Z','#ffc02e','#b57b00',3.5);
  pth(c,'M-46,-66 C-66,-20 -60,30 -44,60 C-36,30 -34,0 -30,-20Z','#ffc02e','#b57b00',4);
  at(c,0,-50,1,Math.sin(t*2)*.03,c=>{pth(c,'M-50,14 C-62,-44 -30,-58 0,-58 C30,-58 62,-44 50,14 C40,34 -40,34 -50,14Z','#3a2230','#1f1018',4);person(c,t,{joy:w>.5});pth(c,'M-45,-6 C-42,-38 -16,-34 0,-44 C16,-34 42,-38 45,-6 C54,-50 24,-58 0,-58 C-24,-58 -54,-50 -45,-6Z','#3a2230');draw(c,E(0,-20,4),'#e2203a');grin(c,0,14,12,.5,'#7a2740',1);
    for(const k of[-1,1])draw(c,E(k*45,20,5,7),'#ffd34d','#b57b00',2.5);for(let i=0;i<5;i++)draw(c,E(-26+i*13,-51-Math.sin(i*.785)*7,7),'#fff','#f0a8c8',2)});
  // basket of flowers on her left arm, right arm waves
  const wx=62+Math.sin(t*9)*9*w;limb(c,[32,4],mix([54,44],[wx+14,-46],w),16,SK,SKL,1);draw(c,E(...mix([52,36],[wx+9,-32],w),7,4),'#ff5a5f');
  limb(c,[-32,4],[-52,46],16,SK,SKL,-1);at(c,-62,62,1,Math.sin(t*2.4)*.05,c=>{pth(c,'M-34,6 C-34,-44 34,-44 34,6',null,'#8a5426',6);for(let i=0;i<7;i++){const x=-30+i*10,y=-4-(i%2)*11,F=['#ff5a5f','#ffd93b','#fff','#ff9a2e'][i%4];for(let j=0;j<5;j++)draw(c,E(x+Math.cos(j*TAU/5)*7,y+Math.sin(j*TAU/5)*7,5.5),F,dark(F,.8),1);draw(c,E(x,y,4.5),'#ffb02e')}pth(c,'M-40,4 L40,4 L30,40 Q0,48 -30,40Z','#d89a58','#7d4c20',4);pth(c,'M-36,16 L36,16 M-33,28 L33,28 M-18,6 L-14,42 M0,6 L0,44 M18,6 L14,42',null,'#a86f34',3)});c.restore()}
function owl(c,t,o){const B='#a8703f',L='#5d3817',f=o.fly||0,h=o.head||0;
  pth(c,'M-24,70 L-16,112 L16,112 L24,70Z','#8a5a30',L,4);
  for(const k of[-1,1])at(c,k*44,-4,[k,1],f?-1.1+Math.sin(t*20)*.75:-.05+Math.sin(t*3)*.03+(o.flap||0)*Math.sin(t*16)*.3,c=>pth(c,'M-8,-18 C36,-14 48,36 22,80 C2,66 -14,30 -8,-18Z',shade(c,'#8a5a30',60,20),L,4));
  draw(c,E(0,24,54,64),shade(c,B,64,20),L,4);draw(c,E(0,38,37,46),'#f7dfb8');for(let r=0;r<4;r++)for(let i=0;i<4-(r%2);i++)pth(c,`M${-24+i*16+(r%2)*8-6},${18+r*15} q6,9 12,0`,null,'#c99a62',3.5);
  at(c,0,-34,1,h,c=>{for(const k of[-1,1])pth(c,`M${k*20},-36 L${k*56},-66 L${k*54},-16Z`,B,L,4);draw(c,E(0,0,58,46),shade(c,B,60,-4),L,4);for(const k of[-1,1]){draw(c,E(k*24,-2,26),'#f7dfb8',L,3);if(o.shut||blink(t*1.3,7))pth(c,`M${k*24-15},0 q15,12 30,0`,null,L,5);else{draw(c,E(k*24,-2,18),'#ffc62e');draw(c,E(k*24+(o.look||0)*4,-1,12),'#1c1420');draw(c,E(k*24-4+(o.look||0)*4,-6,4.5),'#fff')}}pth(c,'M-9,8 L9,8 L0,26Z','#ff9a2e','#a35a00',3.5)});
  for(const k of[-1,1])for(const j of[-1,0,1])draw(c,E(k*20+j*8,88,5,8),'#ff9a2e','#a35a00',2.5)}
// The 13 lesson objects, drawn in 1920x1080 screen space around X,Y. a = seconds since the object's special action, t = clock, s = scene.
const O={},OX=1330,OY=440;
const glow=(c,x,y,r,col='255,235,140',a=.8)=>{const g=c.createRadialGradient(x,y,r*.05,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const leafp=(c,x,y,r,s,col='#4fbf50',l='#22702a')=>at(c,x,y,s,r,c=>{pth(c,'M0,0 C14,-26 44,-30 66,-8 C46,14 16,16 0,0Z',col,l,3.5);pth(c,'M4,-1 Q30,-10 56,-7',null,l,2.5)});
const seed=(c,x,y,r=1)=>at(c,x,y,r,x*.7,c=>{pth(c,'M0,-13 C10,-6 11,8 0,12 C-11,8 -10,-6 0,-13Z','#e3173f','#94082a',2.5);draw(c,E(-3,-2,2.5,4),'rgba(255,255,255,.8)')});
O.anar=(c,t,a,s)=>at(c,OX,OY+20,2.35,Math.sin(t*1.8)*.025,c=>{const L='#8f1126',o=smooth(a/1),R='#e8313f';
  const crown=c=>pth(c,'M-26,-74 L-34,-112 L-14,-98 L0,-118 L14,-98 L34,-112 L26,-74 Q0,-64 -26,-74Z','#f05a4a',L,4);
  // whole fruit; its open half swings out beside it
  if(o>0)at(c,lerp(0,62,o),lerp(0,14,o),lerp(.6,.98,o),o*.22,c=>{draw(c,E(0,6,82,78),shade(c,R,90),L,4);draw(c,E(0,6,70,66),'#ffe9b8','#e0a860',3);
    const S=[[0,6],[-22,-10],[0,-20],[22,-10],[24,14],[0,32],[-24,14],[-42,-22],[-24,-38],[0,-46],[24,-38],[42,-22],[48,6],[42,34],[22,50],[0,58],[-22,50],[-42,34],[-48,6]];S.forEach(([x,y],i)=>seed(c,x,y,.86*pop((a-.35-i*.035)/.5)))});
  at(c,lerp(0,-52,o),0,1,-o*.08,c=>{crown(c);draw(c,E(0,6,88,82),shade(c,R,100,-6),L,4.5);at(c,-40,-24,1,.6,c=>draw(c,E(0,0,10,24),'rgba(255,255,255,.55)'));face(c,-4,8,1.15,{gap:24,blink:blink(t),mouth:.5+.4*o})});
  for(let i=0;i<6;i++){const b=a-.5-i*.06;if(b<0||b>1.4)continue;const x=50+(i-2.5)*36*b,y=-20-150*b+190*b*b;seed(c,x,y,1.05)}});
const tree2=(c,x,y,s,fruit,t=0)=>at(c,x,y,s,0,c=>{pth(c,'M-24,0 C-14,-60 -18,-110 -40,-150 L-14,-138 L0,-170 L14,-138 L44,-156 C18,-110 14,-60 26,0Z','#9b6a3f','#5f3b1c',4);
  const sw=Math.sin(t*1.4)*2;for(const[X,Y,r]of[[-82,-180,58],[82,-180,58],[-48,-236,62],[50,-238,62],[0,-262,60],[0,-190,66]])draw(c,E(X+sw,Y,r+4),'#23722f');for(const[X,Y,r]of[[-82,-180,58],[82,-180,58],[-48,-236,62],[50,-238,62],[0,-262,60],[0,-190,66]])draw(c,E(X+sw,Y,r),shade(c,'#54c255',r*1.6,Y));
  for(let i=0;i<9;i++)draw(c,c=>{const X=-90+rnd(i)*180+sw,Y=-280+rnd(i+20)*120;c.arc(X,Y,12,.3,2.4)},null,'rgba(35,114,47,.45)',4);fruit&&fruit(c,sw)});
const mangoS=(c,x,y,s,r=0)=>at(c,x,y,s,r,c=>{pth(c,'M6,-58 Q8,-72 4,-84',null,'#7a4a1e',7);const g=c.createLinearGradient(-60,-60,60,80);g.addColorStop(0,'#ff7a45');g.addColorStop(.45,'#ffb52e');g.addColorStop(1,'#ffd93b');pth(c,'M10,-62 C62,-68 84,-20 70,26 C56,70 12,90 -28,78 C-72,64 -76,14 -54,-20 C-38,-46 -20,-60 10,-62Z',g,'#b55a00',6);at(c,-30,-14,1,.6,c=>draw(c,E(0,0,9,22),'rgba(255,255,255,.55)'))});
O.aam=(c,t,a,s)=>{const g=pop((t-s.pop)/.9);tree2(c,1420,800,2.0*g,(c,sw)=>{for(const[x,y]of[[-104,-150],[-30,-214],[70,-240],[-70,-262],[24,-286]])mangoS(c,x+sw,y,.24)},t);
  at(c,OX-60,470,2.0*pop((t-s.pop-.35)/.7),Math.sin(t*2)*.05,c=>A.mango(c,t,{i:0,joy:a>0}))};
O.imli=(c,t,a,s)=>at(c,OX,OY-10,2.3,Math.sin(t*1.6)*.03,c=>{const L='#4a2a12';pth(c,'M-122,-70 C-60,-98 40,-92 126,-62',null,L,17);pth(c,'M-122,-70 C-60,-98 40,-92 126,-62',null,'#8a5a30',10);
  for(const[x,y,r]of[[-92,-82,-2.3],[-48,-90,-1.2],[34,-88,-1.9],[86,-76,-.8]])at(c,x,y,.95,r,c=>{pth(c,'M0,0 L78,0',null,'#2f8f3c',4);for(let i=0;i<7;i++)for(const k of[-1,1])draw(c,E(14+i*10,k*9,4.8,9,k*.25),'#5ccb5a','#2f8f3c',2)});
  for(const[x,y,r,q]of[[-66,-82,.2,1.02],[-2,-88,-.05,1.14],[62,-80,-.24,.98]])at(c,x,y,[q*.8,q*1.12],r+Math.sin(t*2+x)*.05,c=>{pth(c,'M0,0 Q2,12 0,22',null,L,6);pth(c,'M-4,20 C16,16 24,34 19,50 C26,62 26,76 18,88 C24,104 18,126 -2,136 C-22,140 -26,122 -20,110 C-30,96 -26,82 -20,72 C-28,60 -26,46 -20,38 C-18,26 -12,20 -4,20Z','#a8683a',L,4.5);for(const Y of[50,82,112])pth(c,`M-12,${Y+4} Q0,${Y-5} 11,${Y+3}`,null,'#7a451e',3.5);draw(c,E(-9,58,3.5,11,.2),'rgba(255,255,255,.35)')})});
O.eekh=(c,t,a,s)=>{[[-190,.92,-.05],[-95,1.04,-.02],[5,1.1,.01],[105,1,.03],[195,.9,.06]].forEach(([dx,h,r],i)=>{const g=smooth((t-s.pop-i*.1)/.9);if(g<=0)return;at(c,OX+dx,800,1,r+Math.sin(t*1.5+i)*.018,c=>{const seg=78*h;for(let j=0;j<7;j++){const q=clamp(g*7-j);if(q<=0)continue;const y=-j*seg;const G=c.createLinearGradient(-22,0,22,0);G.addColorStop(0,'#d9ec7a');G.addColorStop(.5,'#a6d043');G.addColorStop(1,'#6f9e28');c.beginPath();c.roundRect(-20,y-seg*q,40,seg*q,8);c.fillStyle=G;c.fill();c.lineWidth=5;c.strokeStyle='#4c6f18';c.stroke();draw(c,c=>{c.moveTo(-21,y-3);c.lineTo(21,y-3)},null,'#7a5c22',7);
      if((j==3||j==5)&&q==1)at(c,(j+i)%2?20:-20,y,[(j+i)%2?1:-1,1],0,c=>pth(c,'M0,0 C40,-60 90,-66 128,-26 C90,-40 50,-30 0,0Z','#63c84f','#2c7a2a',4))}
    if(g>.95)for(const[k,l]of[[-1,1],[1,1],[-1,.7],[1,.75],[-.25,1.05]])at(c,0,-7*seg+6,[k*l,l],0,c=>pth(c,'M-6,0 C6,-90 60,-120 120,-66 C76,-82 34,-52 10,4Z','#63c84f','#2c7a2a',4))})})};
O.ullu=(c,t,a,s)=>{const f=smooth((t-s.pop)/1.15),x=lerp(1980,OX,f),y=lerp(120,430,f)-Math.sin(f*Math.PI)*60;
  const b=smooth((t-s.pop+.5)/.6);c.save();c.translate((1-b)*700,0);pth(c,'M1960,600 C1700,560 1500,650 1090,655',null,'#5f3b1c',54);pth(c,'M1960,600 C1700,560 1500,650 1090,655',null,'#9b6a3f',42);pth(c,'M1900,592 C1700,566 1560,622 1400,636 M1300,650 L1180,655',null,'#7d5129',5);for(const[X,Y,r]of[[1110,650,-2.6],[1120,656,2.8],[1560,614,-1.2],[1730,582,.8],[1640,606,1.5]])leafp(c,X,Y,r,1.25);c.restore();
  const h=a>0?Math.sin(a*2.6)*.16:0;at(c,x,y,2.1,0,c=>owl(c,t,{fly:f<.97,head:h,look:a>0?Math.sin(a*2.6):0,shut:a>1.9&&a<2.15||a>2.35&&a<2.55,flap:t>s.speak&&t<s.speak+1.4?1:0}))};
const yarn=(c,t,r)=>{draw(c,E(0,0,100),shade(c,'#ff6fb5',110),'#a81e66',5);c.save();c.beginPath();c.arc(0,0,97,0,TAU);c.clip();c.rotate(r);const Y=['#ffd93b','#4fd0ff','#ff9ad0','#b07cf5'];for(let g=0;g<4;g++)for(let i=0;i<4;i++)draw(c,c=>c.ellipse(-70+g*46,(g%2?-60:60),60+i*17,96+i*12,g*.9,0,TAU),null,Y[g],7);c.restore();at(c,-46,-56,1,.7,c=>draw(c,E(0,0,10,22),'rgba(255,255,255,.55)'))};
O.oon=(c,t,a,s)=>{const f=smooth((t-s.pop)/1.4),sw=clamp((t-s.speak+.2)/.9),x=lerp(820,OX-(sw>0?170*smooth(sw):0),f),r=(x-820)/150,y=600-Math.abs(Math.sin(f*9))*60*(1-f);
  pth(c,new Path2D(`M790,790 C${lerp(800,900,f)},${lerp(790,830,f)} ${lerp(810,1100,f)},${lerp(790,700,f)} ${x-40},${y+130}`),null,'#ff6fb5',9);at(c,x,y,1.62,0,c=>{yarn(c,t,r);if(f>.98)face(c,0,4,1.35,{gap:23,blink:blink(t,3),mouth:a>0?.9:.5})});
  if(sw>0)at(c,OX+190,470,2.0*pop(sw),Math.sin(t*2)*.04,c=>{const L='#a81e4c';for(const k of[-1,1])pth(c,`M${k*46},-62 C${k*76},-56 ${k*90},-10 ${k*96},44 L${k*66},52 L${k*52},0Z`,shade(c,'#ff5a7a',90),L,5);pth(c,'M-52,-66 Q0,-40 52,-66 L58,72 Q0,86 -58,72Z',shade(c,'#ff5a7a',100),L,5);for(const k of[-1,1])pth(c,`M${k*66},52 L${k*96},44 L${k*98},58 L${k*69},66Z`,'#ffd93b',L,4);pth(c,'M-26,-66 Q0,-40 26,-66 L22,-76 Q0,-56 -22,-76Z','#ffd93b',L,4);pth(c,'M-58,58 Q0,72 58,58 L58,74 Q0,90 -58,74Z','#ffd93b',L,4);
    pth(c,'M-52,-8 L-36,6 L-20,-8 L-4,6 L12,-8 L28,6 L44,-8 L53,0',null,'#fff',8);for(let i=0;i<5;i++)draw(c,E(-40+i*20,32,6),'#ffe9a0')})};
O.rishi=(c,t,a,s)=>{tree2(c,OX+30,790,2.35,null,t);at(c,OX,628,1.68,0,c=>rishi(c,t,{wave:smooth((t-s.speak-.2)/.4)*(1-smooth((t-s.t1+.4)/.4))}))};
O.edi=(c,t,a,s)=>at(c,OX+10,OY+20,2.35,0,c=>{const p=.5+.5*Math.sin(t*5),L=SKL;
  // side view: toes left, heel right
  pth(c,'M28,-112 C26,-60 20,-26 -10,-8 C-44,10 -92,18 -108,40 C-118,58 -108,72 -90,74 L70,78 C100,78 108,54 100,30 C92,4 88,-50 90,-112Z',shade(c,SK,150,-20),L,5);
  for(const[x,y,r]of[[-108,50,17],[-96,34,11],[-82,25,10],[-69,18,9.5],[-57,12,9]])draw(c,E(x,y,r,r*.92),SK,L,4);draw(c,E(-116,44,6,5),'#ffe3cf');
  c.save();c.globalAlpha=.55+.45*p;const g=c.createRadialGradient(82,50,4,82,50,52);g.addColorStop(0,'rgba(255,70,90,.95)');g.addColorStop(.6,'rgba(255,90,100,.6)');g.addColorStop(1,'rgba(255,90,100,0)');draw(c,E(82,50,52),g);c.restore();draw(c,E(72,2,8,12,.2),null,L,3);
  c.setLineDash([13,10]);c.lineDashOffset=-t*16;draw(c,E(80,48,50+p*3),null,'#ffd400',7);c.setLineDash([]);
  pth(c,'M24,-112 L94,-112 Q98,-98 92,-92 L30,-92 Q20,-98 24,-112Z','#4aa8ff','#1f5f9e',5);
  at(c,146+p*8,48,1,0,c=>pth(c,'M-6,0 L22,-24 L22,-10 L60,-10 L60,10 L22,10 L22,24Z','#ffd400','#a87800',4.5))});
O.ainak=(c,t,a,s)=>{const f=smooth((t-s.pop)/1);at(c,lerp(800,OX,f),lerp(790,OY+10,f)+Math.sin(t*2.2)*12-Math.sin(f*Math.PI)*120,lerp(.3,1,f)*3.0,Math.sin(t*1.7)*.05,c=>{for(const k of[-1,1]){draw(c,E(k*46,0,37),'rgba(200,242,255,.6)');draw(c,E(k*46,0,37),null,k<0?'#a81e66':'#b86300',16);draw(c,E(k*46,0,37),null,k<0?'#ff5fb0':'#ffb02e',10);const sh=((t*.35)%1)*120-60;c.save();c.beginPath();c.arc(k*46,0,31,0,TAU);c.clip();pth(c,new Path2D(`M${k*46+sh-8},-40 l16,0 l-24,80 l-16,0Z`),'rgba(255,255,255,.7)');c.restore();
  pth(c,`M${k*84},-6 L${k*98},-14 C${k*106},-10 ${k*104},14 ${k*98},26`,null,'#43208c',14);pth(c,`M${k*84},-6 L${k*98},-14 C${k*106},-10 ${k*104},14 ${k*98},26`,null,'#8d5cf0',8)}pth(c,'M-11,-6 Q0,-20 11,-6',null,'#43208c',15);pth(c,'M-11,-6 Q0,-20 11,-6',null,'#8d5cf0',9)})};
const pump=d=>d<-.36||d>0?0:d<-.09?smooth((d+.36)/.27):-d/.09; // pestle: lift, then strike at d=0
const KN=(t,s)=>{let y=0;for(let j=0;j<3;j++)y=Math.max(y,pump(t-(s.act1+.25+j*.5)));for(let j=0;j<4;j++)y=Math.max(y,pump(t-(s.talk+.12+j*.46)));return y};
O.okhli=(c,t,a,s)=>{const up=KN(t,s);
  at(c,OX,560,2.15,0,c=>{const L='#5f3414',W='#b9743a';draw(c,E(0,-14,84,22),'#6d3c18',L,5);for(let i=0;i<16;i++)draw(c,E(-56+rnd(i)*112,-12+rnd(i+40)*12-up*rnd(i+9)*16,5.5,4),'#ffe08a','#c08a20',1.5);
   at(c,18,-up*34,1,.24,c=>{const g=c.createLinearGradient(-14,0,14,0);g.addColorStop(0,'#e0a062');g.addColorStop(1,'#9a5a28');pth(c,'M-9,-168 Q0,-180 9,-168 L10,-100 C16,-92 16,-84 10,-76 L14,-6 Q0,8 -14,-6 L-10,-76 C-16,-84 -16,-92 -10,-100Z',g,L,5)});
   pth(c,'M-88,-14 C-92,40 -58,58 -34,68 C-26,76 -34,88 -52,98 L-56,110 L56,110 L52,98 C34,88 26,76 34,68 C58,58 92,40 88,-14 C70,14 -70,14 -88,-14Z',shade(c,W,110,30),L,5);pth(c,'M-82,16 Q0,46 82,16',null,'#ffd34d',7);pth(c,'M-70,34 Q0,62 70,34',null,'#8d5526',4);for(let i=0;i<7;i++)draw(c,E(-54+i*18,40+Math.cos((i-3)*.45)*8-4,4),'#ff7a5a')})};
O.aurat=(c,t,a,s)=>{const f=smooth((t-s.pop)/1.5);at(c,lerp(2050,OX,f),490,1.95,0,c=>aurat(c,t,{walk:f<.98?1:0,wave:Math.max(smooth((t-s.act1)/.4)*(1-smooth((t-s.line2)/.4)),smooth((t-s.speak+.2)/.4))}))};
const grapes=(c,t,o={})=>{pth(c,'M0,-74 Q4,-98 -4,-120',null,'#6b4324',10);const R=[[4,-52],[5,-26],[4,0],[3,26],[2,50],[1,74]];for(const[n,y]of R)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*31+Math.sin(t*2+y*.02)*2;draw(c,E(x,y,18.5),shade(c,'#8d48dc',19,y),'#4c1c8a',3.5);draw(c,E(x-6,y-6,4,5.5),'rgba(255,255,255,.65)')}if(o.face)face(c,0,-14,1.25,{gap:24,blink:blink(t,6),mouth:.7})};
const vleaf=(c,x,y,s,r)=>at(c,x,y,s,r,c=>{pth(c,'M0,0 C-30,-8 -46,-26 -38,-44 C-24,-40 -22,-50 -22,-62 C-6,-58 0,-70 0,-78 C0,-70 6,-58 22,-62 C22,-50 24,-40 38,-44 C46,-26 30,-8 0,0Z','#5cc552','#2a7a2f',4);pth(c,'M0,-4 L0,-58 M0,-20 L-22,-36 M0,-20 L22,-36',null,'#2a7a2f',3)});
O.angoor=(c,t,a,s)=>{const f=smooth((t-s.pop)/.7),bo=f>=1?Math.sin((t-s.pop-.7)*9)*22*Math.exp(-(t-s.pop-.7)*3):0;pth(c,'M960,150 C1150,90 1420,190 1730,110',null,'#5f3b1c',26);pth(c,'M960,150 C1150,90 1420,190 1730,110',null,'#9b6a3f',16);
  at(c,OX,lerp(-140,465,f)+bo,2.35,Math.sin(t*1.7)*.03,c=>grapes(c,t,{face:1}));for(const[x,y,q,r]of[[1010,150,1.3,2.6],[1130,130,1.5,-.4],[1240,150,1.6,2.9],[1400,165,1.6,.3],[1520,150,1.5,2.7],[1650,130,1.4,-.2]])vleaf(c,x,y,q,r+Math.sin(t*1.5+x)*.05)};
O.visarg=(c,t,a,s)=>{const sp=t>s.speak-.1&&t<s.speak+1.2;for(const[i,y]of[[0,300],[1,610]]){const h=(sp?Math.abs(Math.sin((t-s.speak)*7+i))*30:Math.abs(Math.sin(t*2.4+i*.6))*9);glow(c,OX,y-h,230,'255,225,110',.35+.35*smooth(a)*(.6+.4*Math.sin(t*4)));at(c,OX,y-h,1.22,0,c=>{draw(c,E(0,0,100),shade(c,'#f0303c',110),'#8f1126',5);at(c,-46,-52,1,.7,c=>draw(c,E(0,0,12,24),'rgba(255,255,255,.6)'));face(c,0,2,1.6,{gap:22,blink:blink(t,i),mouth:sp?1:.55})})}};
export { A, O, OX, OY, HANDS, golu, miku, cart, clamp, lerp, smooth, pop, blink, lidAt };
