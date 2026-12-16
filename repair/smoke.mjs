import assert from 'node:assert/strict'
const level=Number(process.argv[2]||4)
const base="http://127.0.0.1:18320"
async function call(path,body,cookie='',status=200){
 const r=await fetch(base+path,{method:body?'POST':'GET',body:JSON.stringify(body),headers:{cookie,'content-type':'application/json'}})
 const s=await r.text()
 assert.equal(r.status,status,path+' '+s)
 return r.headers.get('set-cookie')?.split(';')[0] || (s?JSON.parse(s):null)
}
const login=name=>call('/login',{name,password:'demo'+name})
const a=await login('A'),b=await login('B')
const t=await call('/tickets',{device:'E02'},a,201)
await call('/tickets/'+t.id,undefined,b,404)
assert.equal((await call('/tickets?device=E02',undefined,a))[0].id,t.id)
await call('/tickets/'+t.id+'/close',{},a)
await call('/tickets/'+t.id+'/close',{},a,409)
console.log('ticket',t.id,await call('/manual/E01'),await call('/manual/E01'))
if(level>=2){
 const ask=await call('/ask',{q:'E02 F7'},a)
 assert.equal(ask.source,'E02-1')
 console.log(ask)
}
if(level>=3){
 const agent=(q,c=a,code)=>call('/agent',{q},c,code)
 assert.equal((await agent('设备 E01 报错怎么处理')).source,'E01-1')
 assert.match((await agent('我之前的工单修好了吗')).answer,/提供/)
 assert.equal((await agent('工单'+t.id)).answer,'CLOSED')
 assert.equal((await agent('它修好了吗')).answer,'CLOSED')
 assert.match((await agent('它修好了吗',b)).answer,/提供/)
 await agent('工单'+t.id,b,404)
 console.log('agent OK')
}
