// node 1-fondo.mjs carpeta yArriba yAbajo [umbral]  Silueta del Pokémon en cada fotograma: se ajusta el degradado del fondo y lo que se aparta es figura.
import { TRAB } from './trabajo.mjs'
import { createRequire } from 'node:module'
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
const sharp=createRequire(import.meta.url)('sharp'), [dir,ya,yb,um='16']=isMainThread?process.argv.slice(2):workerData.a, D=TRAB+dir+'/', M=TRAB+dir+'-m/'
const lin=(x)=>((x/=255)>0.04045?((x+0.055)/1.055)**2.4:x/12.92),L3=new Float32Array(256).map((_,i)=>lin(i)),F=(t)=>(t>0.008856?Math.cbrt(t):7.787*t+16/116), lab=(r,g,b)=>{r=L3[r];g=L3[g];b=L3[b];const x=F((r*.4124+g*.3576+b*.1805)/.95047),y=F(r*.2126+g*.7152+b*.0722),z=F((r*.0193+g*.1192+b*.9505)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]}
const base=(x,y)=>[1,x,y,x*x,x*y,y*y,x*x*x,x*x*y,x*y*y,y*y*y,y*y*y*y,x*y*y*y]
function resuelve(A,B){const n=A.length,m=B[0].length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let j=0;j<n;j++)if(j!==i){const k=A[j][i]/A[i][i];if(k){for(let c=i;c<n;c++)A[j][c]-=k*A[i][c];for(let c=0;c<m;c++)B[j][c]-=k*B[i][c]}}}return B.map((r,i)=>r.map(v=>v/A[i][i]))}
async function uno(f){
  const {data:d,info:{width:w,height:H}}=await sharp(D+f).blur(1.3).raw().toBuffer({resolveWithObject:true}), y0=+ya,y1=+yb,h=y1-y0,N=w*h,P=new Float32Array(N*3); for(let i=0;i<N;i++){const o=(i+y0*w)*3,q=lab(d[o],d[o+1],d[o+2]);P[i*3]=q[0];P[i*3+1]=q[1];P[i*3+2]=q[2]}
  let usa=(x,y)=>x<w*.06||x>w*.86||y<h*.12, C=null
  for(let v=0;v<7;v++){const n=12,A=Array.from({length:n},()=>new Float64Array(n)),B=Array.from({length:n},()=>[0,0,0]);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){if(v===0?!usa(x,y):0)continue;const i=(y*w+x)*3,b=base(x/w-.5,y/h-.5);if(C){let e=0;for(let c=0;c<3;c++){let p=0;for(let k=0;k<n;k++)p+=C[k][c]*b[k];e+=(p-P[i+c])**2*(c?1:.6)}if(e>(v<3?14:9)**2)continue}for(let k=0;k<n;k++){for(let l=0;l<n;l++)A[k][l]+=b[k]*b[l];for(let c=0;c<3;c++)B[k][c]+=b[k]*P[i+c]}}for(let k=0;k<n;k++)A[k][k]+=1e-3;C=resuelve(A.map(r=>[...r]),B)}
  const dif=Buffer.alloc(N);for(let y=0;y<h;y++){for(let x=0;x<w;x++){const i=y*w+x,b=base(x/w-.5,y/h-.5);let e=0;for(let c=0;c<3;c++){let p=0;for(let k=0;k<12;k++)p+=C[k][c]*b[k];e+=(p-P[i*3+c])**2*(c?1:.6)}dif[i]=Math.min(255,Math.sqrt(e)*4)}}
  await sharp(dif,{raw:{width:w,height:h,channels:1}}).png({compressionLevel:2}).toFile(M+f.replace('.jpg','.png'))
}
if(isMainThread){mkdirSync(M,{recursive:true});const F=readdirSync(D).filter(f=>/jpg$/.test(f)),K=6;await Promise.all(Array.from({length:K},(_,k)=>new Promise((ok,no)=>new Worker(new URL(import.meta.url),{workerData:{a:[dir,ya,yb,um],F:F.filter((_,i)=>i%K===k)}}).on('exit',ok).on('error',no))));const T=F.filter((_,i)=>i%Math.ceil(F.length/20)===0),m=await sharp(M+T[0].replace('jpg','png')).metadata(),h=Math.round(300*m.height/m.width);await sharp({create:{width:3000,height:h*2,channels:3,background:'#000'}}).composite(await Promise.all(T.slice(0,20).map(async(f,i)=>({input:await sharp(M+f.replace('jpg','png')).resize(300,h).toBuffer(),left:(i%10)*300,top:(i/10|0)*h})))).jpeg().toFile(TRAB+dir+'-m.jpg');console.log(F.length)}else{for(const f of workerData.F)await uno(f)}
