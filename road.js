/* TripNE road: one long photo panorama, one looping road and one car. Everything is placed from a single number (how far the car has driven),
   so the wheels, the road and the hills can never disagree. World unit: one pixel of the panorama. */
const C=[2554,3903.5,5238,6588,7935,9287,10628,11976.5],H=720,PW=14319,PN=8,PAR=.86;
const J=[[1,1,0],[1,-1,-45],[0,1,-30],[0,-1,0],[2,1,0],[2,-1,30],[2,1,-20]],TW=[715,764,774],TS=[1,1.12,1.04,.9,.98,.92,1.03];   /* trees at each join: picture, mirrored, shift */
const CAR=[1120,588],WH=[[261,485,93],[936,485,93]],RD=[2124,352,46];
export const AT=v=>{v=Math.max(0,Math.min(7,v));const i=Math.min(6,Math.floor(v));return C[i]+(C[i+1]-C[i])*(v-i)};
export function road(cv,dir='trip2'){const x=cv.getContext('2d',{alpha:false});let dead=false,W=0,Hh=0,D=1;const im={},P=[];let pt=0,ps=0,pe=0,pd=0;
 const get=n=>new Promise(r=>{const g=new Image();g.onload=()=>(g.decode?.()||Promise.resolve()).catch(()=>{}).then(()=>{if(!dead)im[n]=g;r()});g.onerror=()=>r();g.src=`${dir}/${n}.webp`});
 const ready=Promise.all(['road','car','w0','w1','p0','p1','p2','t0','t1','fog0','fog1'].map(get)).then(async()=>{for(const n of['p3','p4','t2','p5','p6','p7'])await get(n)});
 return{first:Promise.all([]),ready,off(){dead=true;for(const k in im)delete im[k]},draw(v,sp=0,t=0){
  const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(w!==W||h!==Hh||d!==D){W=w;Hh=h;D=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const tall=w/h<1,hv=tall?h*.56:h,edge=hv*(tall?.72:.735),k=edge/H,F=w*(tall?.5:.6),Fc=w*(tall?.5:.53),cx=AT(v),q=(a,b,c,e,g)=>im[a]&&x.drawImage(im[a],b,c,e,g);
  x.setTransform(D,0,0,D,0,0);x.imageSmoothingQuality='high';x.fillStyle='#c9ced1';x.fillRect(0,0,w,edge);x.fillStyle='#55585a';x.fillRect(0,edge,w,h-edge);
  /* hills and places */
  for(let i=0;i<PN;i++){const a=Math.round(i*PW/PN),b=Math.min(PW,Math.round((i+1)*PW/PN)+2),X=F+(a-cx)*k;if(X<w&&X+(b-a)*k>0)q('p'+i,X,0,(b-a)*k,edge+1)}
  /* mist lies where one state becomes the next: a tall bank behind the trees hides the change of land */
  const near_=X=>{const u=Math.min(1,Math.max(0,(Math.abs(X-F)/k-220)/480));return 1-.5*u*u*(3-2*u)};   /* full in the middle of the change, thinner beside a place where the car stops */
  const fg=(n,X,y,fw,fh,al)=>{if(!im[n]||X+fw/2<0||X-fw/2>w)return;x.globalAlpha=al;x.drawImage(im[n],X-fw/2,y,fw,fh);x.globalAlpha=1};
  for(let i=0;i<7;i++)fg('fog0',F+((C[i]+C[i+1])/2-cx)*k,-edge*.05,1080*k,edge*1.1,.93*near_(F+((C[i]+C[i+1])/2-cx)*k));
  /* roadside trees, nearer to us, so they pass a little faster */
  const kr=k/PAR;
  for(let i=0;i<7;i++){const[n,s,o]=J[i],z=k*TS[i]*.98,tw=TW[n]*z,th=760*z,X=F+((C[i]+C[i+1])/2+o-cx)*kr;if(X+tw/2<0||X-tw/2>w||!im['t'+n])continue;const y=edge+16*k-th;if(s<0){x.save();x.translate(X,0);x.scale(-1,1);x.drawImage(im['t'+n],-tw/2,y,tw,th);x.restore()}else x.drawImage(im['t'+n],X-tw/2,y,tw,th)}
  /* thinner mist in front, drifting slowly, melts the sides and feet of the trees */
  for(let i=0;i<7;i++){const X=F+((C[i]+C[i+1])/2-cx)*kr;for(let s=-1;s<2;s+=2)fg('fog1',X+s*330*k+Math.sin(t*.11+i*2+s)*26*k,edge*(.30+.04*s)+Math.sin(t*.09+i+s*2)*6*k,860*k,edge*.86,.8*near_(X))}
  /* the road */
  const rs=(hv-edge)/(RD[1]-RD[2]),rw=RD[0]*rs,ry=edge-RD[2]*rs,trav=(cx-C[0])*kr;let X=-((trav%rw)+rw)%rw;for(;X<w;X+=rw)q('road',X,ry,rw+.6,RD[1]*rs);
  /* the car: wheels stand on the far lane and turn by exactly the distance driven */
  const cw=Math.min(hv*(tall?.47:.40),w*.56),cs=cw/CAR[0],base=edge+(hv-edge)*.335,cy=base-CAR[1]*cs+2*cs,cX=Fc-cw/2,ang=trav/(WH[0][2]*cs);
  const sh=(sx,sy,rx,ry_,al)=>{x.save();x.translate(sx,sy);x.scale(rx,ry_);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(12,14,16,${al})`);g.addColorStop(.55,`rgba(12,14,16,${al*.55})`);g.addColorStop(1,'rgba(12,14,16,0)');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
  sh(Fc,base-13*cs,cw*.52,cw*.042,.62);sh(Fc,base-24*cs,cw*.45,cw*.04,.62);for(const a of WH)sh(cX+a[0]*cs,base-4*cs,a[2]*cs*.98,a[2]*cs*.13,.95);
  const bob=Math.min(1,Math.abs(sp)*2.4)*(Math.sin(trav*.041)+Math.sin(trav*.0173+1)*.7)*.45;
  /* exhaust and dust: a puff is left where it was born, then the road carries it away while it grows and fades */
  const dt=Math.min(.05,Math.max(0,t-pt)),ac=dt?Math.max(0,(Math.abs(sp)-ps)/dt):0;pt=t;ps=Math.abs(sp);const go_=Math.min(1,ps*2);
  if(dt&&im.fog1){pe+=dt*(2.2+24*Math.min(1,ac*2.4)+5*go_);while(pe>1){pe--;const f=Math.min(1,ac*2.4);P.push({x:cX+42*cs,y:cy+462*cs,b:trav,vx:-(26+24*f+Math.random()*26)*cs*3,vy:-(5+Math.random()*13)*cs*3,r:(9+Math.random()*7)*cs,g:(40+34*f+Math.random()*18)*cs,l:0,m:1.3+Math.random()*1.3,a:.13+.17*f})}
   pd+=dt*11*go_;while(pd>1){pd--;const a=WH[Math.random()<.65?0:1];P.push({x:cX+(a[0]-70)*cs,y:base-6*cs,b:trav,vx:-20*cs,vy:-(4+Math.random()*7)*cs,r:(14+Math.random()*12)*cs,g:52*cs,l:0,m:.9+Math.random()*.6,a:.2*go_})}}
  for(let i=P.length;i--;){const o=P[i];o.l+=dt;const u=o.l/o.m;if(u>=1){P.splice(i,1);continue}const e=(1-Math.exp(-2.2*o.l))/2.2,r=o.r+o.g*Math.sqrt(o.l);fg('fog1',o.x+o.vx*e-(trav-o.b)*.86,o.y+o.vy*o.l*1.6-r*.9,r*3,r*1.8,o.a*Math.min(1,u*22)*(1-u)*(1-u)*1.5)}
  q('car',cX,cy+bob,cw,CAR[1]*cs);
  WH.forEach((a,i)=>{const g=im['w'+i];if(!g)return;const r=(a[2]+3)*cs;x.save();x.translate(cX+a[0]*cs,cy+a[1]*cs);x.rotate(ang);x.drawImage(g,-r,-r,r*2,r*2);x.restore()});
  /* a thin veil rolls over the road itself */
  for(let i=0;i<7;i++){const X=F+((C[i]+C[i+1])/2-cx)*kr*1.12+Math.sin(t*.13+i)*30*k;fg('fog1',X,edge-90*k,1500*k,(hv-edge)*.95+90*k,.5*near_(X));fg('fog1',X-520*k,edge-20*k,900*k,(hv-edge)*.8,.34*near_(X-520*k))}}}}
