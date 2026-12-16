import {performance} from 'node:perf_hooks'
const url='http://127.0.0.1:18320/manual/E01'
async function round(n){
 let ms=[],ok=0
 await Promise.all(Array.from({length:8},async()=>{
 for(let i=0;i<n;i++){
 const start=performance.now()
 try{const r=await fetch(url,{signal:AbortSignal.timeout(3000)});await r.text();if(r.ok)ok++}catch{}
 ms.push(performance.now()-start)
 }
 }))
 ms.sort((a,b)=>a-b)
 console.log({requests:ms.length,ok,p95ms:ms[Math.ceil(ms.length*.95)-1]})
}
await round(5)
await round(50)
