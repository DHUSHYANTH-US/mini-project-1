import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';

const dir=mkdtempSync(join(tmpdir(),'giftora-test-'));
const port=31000+Math.floor(Math.random()*10000);
let server, adminCookie, userCookie, otherCookie;
async function request(path,{method='GET',body,cookie}={}){const res=await fetch(`http://127.0.0.1:${port}/api${path}`,{method,headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};}
before(async()=>{server=spawn(process.execPath,[resolve('server/index.js')],{cwd:dir,env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']}); await Promise.race([once(server.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(new Error('server startup timed out')),10000))]);});
after(()=>{server?.kill();rmSync(dir,{recursive:true,force:true})});
test('authentication, account isolation, planning and admin analytics',async()=>{
 assert.equal((await request('/gifts')).status,401);
 assert.equal((await request('/login',{method:'POST',body:{email:'admin@gmail.com',password:'wrong'}})).status,401);
 let r=await request('/login',{method:'POST',body:{email:'admin@gmail.com',password:'admin1'}});assert.equal(r.data.user.role,'admin');adminCookie=r.cookie;
 r=await request('/register',{method:'POST',body:{name:'Test Person',email:'person@example.com',password:'secret1'}});assert.equal(r.data.user.role,'user');userCookie=r.cookie;
 assert.equal((await request('/register',{method:'POST',body:{name:'Duplicate',email:'person@example.com',password:'secret1'}})).status,400);
 r=await request('/register',{method:'POST',body:{name:'Other',email:'other@example.com',password:'secret1'}});otherCookie=r.cookie;
 assert.equal((await request('/admin',{cookie:userCookie})).status,403);assert.ok((await request('/admin',{cookie:adminCookie})).data.sales.length);
 r=await request('/profile',{method:'PUT',cookie:userCookie,body:{name:'Updated',budget:2500}});assert.equal(r.data.user.budget,2500);
 const gift={name:'A rose',recipient:'Someone',occasion:'Birthday',category:'Romantic',price:300,notes:'Nice',purchased:false};
 r=await request('/gifts',{method:'POST',cookie:userCookie,body:gift});const id=r.data.id;assert.ok(id);
 assert.equal((await request('/gifts',{cookie:otherCookie})).data.length,0);
 assert.equal((await request(`/gifts/${id}`,{method:'DELETE',cookie:otherCookie})).status,404);
 r=await request(`/gifts/${id}`,{method:'PUT',cookie:userCookie,body:{...gift,purchased:true}});assert.equal(r.data.purchased,1);
 assert.equal((await request('/gifts',{method:'POST',cookie:userCookie,body:{...gift,price:-1}})).status,400);
 r=await request('/occasions',{method:'POST',cookie:userCookie,body:{title:'Our day',person:'Someone',date:'2027-02-14',type:'Anniversary',reminder_days:7}});const occasion=r.data.id;assert.ok(occasion);
 assert.equal((await request(`/occasions/${occasion}`,{method:'PUT',cookie:userCookie,body:{title:'Our day',person:'Someone',date:'2027-02-30',type:'Anniversary',reminder_days:7}})).status,400);
 assert.equal((await request('/products',{cookie:userCookie})).data[0].reviews.length,2);
 assert.equal((await request('/products/1/reviews',{method:'POST',cookie:userCookie,body:{rating:1,text:'Not for me'}})).status,200);
 assert.equal((await request('/products',{cookie:userCookie})).data[0].reviews.length,3);
 assert.equal((await request(`/occasions/${occasion}`,{method:'DELETE',cookie:userCookie})).status,200);
 assert.equal((await request(`/gifts/${id}`,{method:'DELETE',cookie:userCookie})).status,200);
 await request('/logout',{method:'POST',cookie:userCookie});assert.equal((await request('/me',{cookie:userCookie})).status,401);
});
