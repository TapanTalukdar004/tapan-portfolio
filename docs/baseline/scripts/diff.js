// compares two folders of pictures. usage: node diff.js A B
const fs=require('fs'),{PNG}=require('pngjs'),pm=require('pixelmatch');const f=pm.default||pm,[,,A,B]=process.argv;let bad=0;
for(const n of fs.readdirSync(A).filter(n=>n.endsWith('.png'))){const a=PNG.sync.read(fs.readFileSync(A+'/'+n)),b=PNG.sync.read(fs.readFileSync(B+'/'+n));const d=f(a.data,b.data,null,a.width,a.height,{threshold:.1});if(d){bad++;console.log(n,d,'pixels',(d/a.width/a.height*100).toFixed(3)+'%')}}console.log('files that differ:',bad)
