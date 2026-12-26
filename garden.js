/* nielit: iris flowers whose petals follow real measurements */
import {T,cl,ez,mix,seg,V,stage} from './kit.js';
import {iris} from './props.js';
export const KIND=[{c0:'#3d6fc4',c1:'#bfe6ff',m:[1.46,.25],sep:.92},{c0:'#6a3ac0',c1:'#e3c2ff',m:[4.26,1.33],sep:1},{c0:'#a03a5e',c1:'#ffc9a8',m:[5.55,2.03],sep:1.12}];
const L=v=>.42+v/6.9*.80,Wd=v=>.34+v/2.5*1.02;
export function garden(cv){const st=stage(cv,{fov:30,sun:[-3,6,4],warm:'#fff',power:2.2,sky:.55,span:4,env:1}),{S,cam}=st;
 const rim=new T.DirectionalLight('#9a7cff',2.6);rim.position.set(4,3,-4);S.add(rim);
 const mk=k=>{const K=KIND[k],f=iris({len:L(K.m[0]),wid:Wd(K.m[1]),sep:K.sep,c0:K.c0,c1:K.c1}),g=new T.Group(),h=new T.Group();h.add(f);g.add(h);g.f=f;g.h=h;S.add(g);f.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g};
 const trio=[0,1,2].map(mk),one=mk(1);const N=240,p=new Float32Array(N*3),sd=[];for(let i=0;i<N;i++){sd.push([Math.random(),Math.random(),Math.random(),Math.random()])}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=64;{const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe2a099');g.addColorStop(1,'#ffe2a000');x.fillStyle=g;x.fillRect(0,0,64,64)}const pm=new T.PointsMaterial({size:.055,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ffd58a'});S.add(new T.Points(pg,pm));
 const val=[4.26,1.33],col=[new T.Color(KIND[1].c0),new T.Color(KIND[1].c1)],tc=[new T.Color(),new T.Color()];let last='';
 return{off:()=>st.off(),
  /* a: 0 the three together, 1 the single flower. v: petal length and width in cm. k: its kind */
  frame(t,a,v,k,mx=0,my=0){st.size();if(!st.W)return;const A=st.W/st.H,tall=A<.8,gr=ez(seg(t,.3,2.4));
   trio.forEach((g,i)=>{const x=tall?(i-1)*1.05:1.46+(i-1)*1.12,y=tall?[.75,1.35,.35][i]:[-.15,.55,.18][i];g.visible=a<.98;g.position.set(x,y-(1-gr)*(1.4+i*.3)-a*3.2,[.3,-.7,.5][i]);const s=(tall?.62:.74)*(1-a*.3);g.scale.setScalar(s);g.h.rotation.set(.34+Math.sin(t*.7+i)*.05+my*.08,t*.10+i*1.9+mx*.35,Math.sin(t*.9+i*2)*.06);const o=ez(seg(t,.7+i*.35,2.6+i*.35));if(g.o!==o){g.o=o;const K=KIND[i];g.f.shape(L(K.m[0]),Wd(K.m[1]),K.sep,K.c0,K.c1,.06+.94*o)}});
   one.visible=a>.02;one.position.set(tall?0:1.45,(tall?1.62:.42)-(1-a)*3.4,0);one.scale.setScalar(tall?.56:1.28);one.h.rotation.set(.46+my*.10,t*.18+mx*.5,Math.sin(t*.9)*.05);if(a>.02){val[0]+=(v[0]-val[0])*.14;val[1]+=(v[1]-val[1])*.14;tc[0].set(KIND[k].c0);tc[1].set(KIND[k].c1);col[0].lerp(tc[0],.10);col[1].lerp(tc[1],.10);const q=val[0].toFixed(2)+val[1].toFixed(2)+col[0].getHexString();if(q!==last){last=q;one.f.shape(L(val[0]),Wd(val[1]),KIND[k].sep,'#'+col[0].getHexString(),'#'+col[1].getHexString(),1)}}
   for(let i=0;i<N;i++){const s=sd[i],y=((s[1]+t*(.012+s[3]*.018))%1);p[i*3]=(s[0]-.5)*9+Math.sin(t*.4+s[2]*9)*.3;p[i*3+1]=y*5.4-2.4;p[i*3+2]=(s[2]-.5)*4}pg.attributes.position.needsUpdate=true;pm.opacity=.75*gr;
   cam.position.set(mx*.25,.75-my*.12,tall?8.4:7.2);cam.lookAt(0,.35,0);if(!self.noDraw)st.draw()}}}
