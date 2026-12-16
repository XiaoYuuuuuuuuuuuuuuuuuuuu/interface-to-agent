// Run from the built repair directory. Both services use dedicated loopback ports.
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
let mode='repeat',calls=0
const ai=createServer(async(req,res)=>{
 for await(const _ of req){}
 if(mode==='slow')await wait(3700)
 if(req.url==='/finish')calls++
 res.setHeader('content-type','application/json')
 res.end(JSON.stringify({tool:'getTicketStatus',ticketId:1}))
})
await new Promise(resolve=>ai.listen(18461,'127.0.0.1',resolve))
const base='http://127.0.0.1:18460'
const child=spawn('java',['-jar','target/repair-1.jar','--server.port=18460','--spring.datasource.url=jdbc:h2:mem:fault;MODE=MySQL;DATABASE_TO_LOWER=TRUE','--spring.datasource.username=sa','--spring.datasource.password='],{windowsHide:true,env:{...process.env,AI_URL:'http://127.0.0.1:18461'},stdio:'inherit'})
async function post(path,data,cookie=''){
 return fetch(base+path,{method:'POST',headers:{'content-type':'application/json',cookie},body:JSON.stringify(data)})
}
try{
 for(let i=0;i<100;i++){if(child.exitCode!=null)throw Error('Java failed');try{if((await fetch(base+'/health')).ok)break}catch{}await wait(300)}
 for(let name of ['B','A']){
 let r=await post('/login',{name,password:'demo'+name})
 let cookie=r.headers.get('set-cookie').split(';')[0]
 let out=await post('/agent',{q:'工单1'},cookie)
 assert.equal(out.status,name==='A'?502:404)
 assert.equal(calls,name==='A'?1:0)
 if(name==='A'){mode='slow';assert.equal((await post('/agent',{q:'工单1'},cookie)).status,504)}
 }
 console.log('PASS unauthorized / repeat tool / timeout')
}finally{child.kill();ai.closeAllConnections();ai.close()}
