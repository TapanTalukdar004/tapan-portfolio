/* plays a set of rendered pictures by a number instead of by time. pan: how far the camera moves between two pictures (in widths), so in-between moments slide instead of blinking */
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ez=t=>t*t*(3-2*t);
export function reel(cv,o){const x=cv.getContext('2d'),N=o.n,im=[],ok=[],top=[];let dead=false,W=0,H=0,D=1,at=0;const want=[...new Set([...(o.first||[]),...[8,4,2,1].flatMap(s=>Array.from({length:Math.ceil(N/s)},(_,i)=>i*s))])];
 const get=(src)=>new Promise(r=>{const g=new Image();g.onload=()=>(g.decode?.()||Promise.resolve()).catch(()=>{}).then(()=>r(g));g.onerror=()=>r(null);g.src=src}),nn=i=>String(i).padStart(2,'0');
 const load=async()=>{while(!dead&&at<want.length){const i=want[at++];if(o.every&&i%o.every)continue;const [a,c]=await Promise.all([get(`${o.dir}/${nn(i)}.webp`),o.car?get(`${o.dir}/c${nn(i)}.webp`):null]);if(a){im[i]=a;top[i]=c;ok[i]=1}}};for(let k=0;k<4;k++)load();
 const near=(f,d)=>{for(let i=d<0?Math.floor(f):Math.ceil(f);i>=0&&i<N;i+=d)if(ok[i])return i;return-1};
 return{off(){dead=true;im.length=0},frame(p){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(w!==W||h!==H||d!==D){W=w;H=h;D=d;cv.width=w*d;cv.height=h*d}if(self.noDraw)return;
  const f=cl(p,0,1)*(N-1);let a=near(f,-1),b=near(f,1);x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);if(a<0&&b<0)return;if(a<0)a=b;if(b<0)b=a;const{iw,ox,oy}=o.place(W,H),ih=iw/o.ar,u=a===b?0:cl((f-a)/(b-a));x.imageSmoothingQuality='high';
  if(o.pan&&b-a<=4&&u>.001&&u<.999){const s=o.pan*iw*(b-a);x.drawImage(im[a],ox-u*s,oy,iw,ih);x.globalAlpha=ez(cl((u-.25)/.5));x.drawImage(im[b],ox+(1-u)*s,oy,iw,ih);x.globalAlpha=1}
  else{const k=o.pan?(u>.5?1:0):ez(cl((u-.15)/.7));x.drawImage(im[k===1?b:a],ox,oy,iw,ih);if(k>0&&k<1){x.globalAlpha=k;x.drawImage(im[b],ox,oy,iw,ih);x.globalAlpha=1}}
  if(o.car){const q=o.car,m=u>.5?b:a,c=top[m];if(c&&q[a]&&q[b]){const X=q[a][0]+(q[b][0]-q[a][0])*u,Y=q[a][1]+(q[b][1]-q[a][1])*u,k=iw/o.w;x.drawImage(c,ox+X*k,oy+Y*k,c.width*k,c.height*k)}}}}}
