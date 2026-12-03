import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newDb } from 'pg-mem';
import { initializeCloud, createCloudApp } from '../server/cloud.js';

test('cloud API keeps data shared across app instances and isolates accounts', async()=>{
  const db=newDb({noAstCoverageCheck:true});const {Pool}=db.adapters.createPg();const pool=new Pool();
  await initializeCloud(pool,'different-admin-password',{enableRLS:false});
  await initializeCloud(pool,'ignored-after-first-creation',{enableRLS:false});
  const app=createCloudApp(pool,{secureCookies:false});const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const port=server.address().port;
  async function request(path,{method='GET',body,cookie}={}){const r=await fetch(`http://127.0.0.1:${port}/api${path}`,{method,headers:{'content-type':'application/json',...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};}
  try {
    let r=await request('/login',{method:'POST',body:{email:'admin@gmail.com',password:'different-admin-password'}});assert.equal(r.status,200);const admin=r.cookie;
    r=await request('/register',{method:'POST',body:{name:'First User',email:'first@example.com',password:'secret1'}});assert.equal(r.status,200);const first=r.cookie;
    r=await request('/register',{method:'POST',body:{name:'Second User',email:'second@example.com',password:'secret1'}});const second=r.cookie;
    assert.equal((await request('/admin',{cookie:first})).status,403);
    assert.equal((await request('/admin',{cookie:admin})).data.users.length,3);
    const gift={name:'Rose',recipient:'Pat',occasion:'Birthday',category:'Romantic',price:500,notes:'',purchased:false};
    r=await request('/gifts',{method:'POST',cookie:first,body:gift});assert.equal(r.status,200);let id=r.data.id;
    assert.equal((await request('/gifts',{cookie:second})).data.length,0);
    assert.equal((await request(`/gifts/${id}`,{method:'DELETE',cookie:second})).status,404);
    assert.equal((await request(`/gifts/${id}`,{method:'PUT',cookie:first,body:{...gift,purchased:true}})).data.purchased,1);
    const occ={title:'Our day',person:'Pat',date:'2027-02-14',type:'Anniversary',reminder_days:7};
    r=await request('/occasions',{method:'POST',cookie:first,body:occ});assert.equal(r.status,200);
    assert.equal((await request('/products',{cookie:first})).data[0].reviews.length,2);
    assert.equal((await request('/products/1/reviews',{method:'POST',cookie:first,body:{rating:1,text:'Not for me'}})).status,200);
    assert.equal((await request('/products',{cookie:second})).data[0].reviews.length,3);
    // A fresh app instance on the same database represents a different serverless instance.
    const server2=createCloudApp(pool,{secureCookies:false}).listen(0,'127.0.0.1');await new Promise(r=>server2.once('listening',r));
    const shared=await fetch(`http://127.0.0.1:${server2.address().port}/api/gifts`,{headers:{cookie:first}}).then(r=>r.json());assert.equal(shared[0].name,'Rose');await new Promise(r=>server2.close(r));
    await request('/logout',{method:'POST',cookie:first});assert.equal((await request('/me',{cookie:first})).status,401);
  } finally { await new Promise(r=>server.close(r));await pool.end(); }
});
