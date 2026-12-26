// real download sizes on the live site. usage: node bytes.js W H seconds out
const{chromium}=require('playwright'),fs=require('fs');const[,,W,H,SEC,OUT]=process.argv,U='https://tapan-portfolio-rouge.vercel.app/';
const kind=u=>/\.(mp4|webm)$/.test(u)?'films':/\.json$/.test(u)?'json':/\.js$/.test(u)?'js':/\.css|css2/.test(u)?'css':/\.woff2/.test(u)?'fonts':/\.(webp|jpg|png)$/.test(u)?'pictures':/\/$/.test(u)?'html':'other';
(async()=>{const b=await chromium.launch({proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined}),c=await b.newContext({viewport:{width:+W,height:+H},isMobile:+W<700,hasTouch:+W<700}),p=await c.newPage(),d=await c.newCDPSession(p);await d.send('Network.enable');
const url={},got=[];const t0=Date.now();d.on('Network.requestWillBeSent',e=>url[e.requestId]=e.request.url);d.on('Network.responseReceived',e=>{url[e.requestId+'s']=e.response.status});
let live={};d.on('Network.dataReceived',e=>{live[e.requestId]=(live[e.requestId]||0)+e.encodedDataLength});d.on('Network.loadingFinished',e=>{live[e.requestId]=e.encodedDataLength;got.push([Date.now()-t0,url[e.requestId],e.encodedDataLength,url[e.requestId+'s']])});
const snap=n=>{const o={at:n,ms:Date.now()-t0,total:0,requests:0,by:{}};for(const k in live){const u=url[k]||'';if(u.startsWith('blob:')||u.startsWith('data:'))continue;const q=kind(u.split('?')[0]);o.total+=live[k];o.requests++;(o.by[q]=o.by[q]||[0,0])[0]+=live[k];o.by[q][1]++}return o};const out=[];
await p.goto(U,{waitUntil:'commit'});await p.waitForFunction(()=>document.querySelector('#load')?.style.opacity==='0',null,{timeout:60000,polling:20});out.push(snap('usable'));
while(Date.now()-t0<SEC*1000)await p.waitForTimeout(500);out.push(snap(SEC+'s'));
fs.writeFileSync(OUT,JSON.stringify({W,H,out,got},null,1));for(const o of out)console.log(W,o.at,o.ms+'ms',(o.total/1e6).toFixed(2)+'MB',o.requests+'req',Object.entries(o.by).map(([k,v])=>k+' '+(v[0]/1e6).toFixed(3)+'/'+v[1]).join(', '));await b.close()})()
