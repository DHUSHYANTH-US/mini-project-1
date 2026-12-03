import express from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';

// PostgreSQL persists independently of Vercel's short-lived function instances.
export async function initializeCloud(pool, adminPassword, { enableRLS = true } = {}) {
  if (!adminPassword || adminPassword.length < 6) throw new Error('ADMIN_PASSWORD must be configured (minimum 6 characters).');
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', budget DOUBLE PRECISION NOT NULL DEFAULT 5000)`,
    `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires BIGINT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS gifts (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, recipient TEXT NOT NULL, occasion TEXT NOT NULL, category TEXT NOT NULL, price DOUBLE PRECISION NOT NULL, purchased INTEGER NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS occasions (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, person TEXT NOT NULL, date TEXT NOT NULL, reminder_days INTEGER NOT NULL DEFAULT 7, type TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price DOUBLE PRECISION NOT NULL, owner TEXT NOT NULL, company TEXT NOT NULL, icon TEXT NOT NULL, color TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS reviews (id SERIAL PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), author TEXT NOT NULL, rating INTEGER NOT NULL, text TEXT NOT NULL, seed_key TEXT UNIQUE)`,
    `CREATE TABLE IF NOT EXISTS demo_sales (id SERIAL PRIMARY KEY, seller TEXT NOT NULL, buyer TEXT NOT NULL, product TEXT NOT NULL, revenue DOUBLE PRECISION NOT NULL, cost DOUBLE PRECISION NOT NULL, seed_key TEXT UNIQUE)`
  ];
  for (const sql of statements) await pool.query(sql);
  // Supabase exposes the public schema through its API. Block direct access;
  // the trusted server connects as postgres, which bypasses row-level security.
  if (enableRLS) for (const table of ['users','sessions','gifts','occasions','products','reviews','demo_sales']) await pool.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
  await pool.query(`INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,'admin') ON CONFLICT (email) DO NOTHING`, ['Giftora Admin','admin@gmail.com',await bcrypt.hash(adminPassword,10)]);
  const products = [
    ['Forever Rose Box','Romantic',1299,'Ananya Rao','Petal & Co.','🌹','rose'],
    ['Our Story Journal','Personalized',799,'Rohan Mehta','Little Love Co.','📔','lavender'],
    ['Cozy Date Night Kit','Experiences',1599,'Meera Kapoor','The Together Co.','🕯️','peach'],
    ['Heart Keepsake','Jewelry',999,'Aarav Shah','Moonlit Studio','💝','pink'],
    ['Memory Photo Frame','Personalized',649,'Diya Nair','Paper & Heart','🖼️','butter'],
    ['Sweet Moments Hamper','Food & Treats',1199,'Kabir Singh','The Treat House','🍫','mint']
  ];
  for (const [i,p] of products.entries()) {
    await pool.query('INSERT INTO products(id,name,category,price,owner,company,icon,color) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING',[i+1,...p]);
    await pool.query('INSERT INTO reviews(product_id,author,rating,text,seed_key) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (seed_key) DO NOTHING',[i+1,'A happy customer',5,['Beautifully packed and so thoughtful!','Such a lovely little surprise.','Made our day feel extra special.'][(i+1)%3],`good-${i}`]);
    await pool.query('INSERT INTO reviews(product_id,author,rating,text,seed_key) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (seed_key) DO NOTHING',[i+1,'A sample customer',2,['Cute idea, but delivery was a little slow.','Lovely overall, though smaller than expected.','Nice quality, but the packaging could be better.'][(i+1)%3],`bad-${i}`]);
  }
  const sales=[['Ananya Rao','Priya S.','Forever Rose Box',1299,760],['Rohan Mehta','Arjun K.','Our Story Journal',799,420],['Meera Kapoor','Nisha R.','Cozy Date Night Kit',1599,950],['Aarav Shah','Vikram M.','Heart Keepsake',999,550],['Ananya Rao','Riya P.','Forever Rose Box',1299,760]];
  for (const [i,s] of sales.entries()) await pool.query('INSERT INTO demo_sales(seller,buyer,product,revenue,cost,seed_key) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (seed_key) DO NOTHING',[...s,`sale-${i}`]);
}
const clean=v=>typeof v==='string'?v.trim():'';
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const hash=s=>createHash('sha256').update(s).digest('hex');
const cookie=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('='))).giftora;
function validateGift(b){const name=clean(b.name),recipient=clean(b.recipient),occasion=clean(b.occasion),category=clean(b.category),notes=clean(b.notes),price=Number(b.price);if(!name||!recipient||!occasion||!category||[name,recipient,occasion,category].some(x=>x.length>100)||notes.length>1000||b.price===''||!Number.isFinite(price)||price<0||price>100000000)return null;return {name,recipient,occasion,category,notes,price,purchased:b.purchased?1:0};}
function validateOccasion(b){const title=clean(b.title),person=clean(b.person),date=clean(b.date),type=clean(b.type),reminder_days=Number(b.reminder_days),d=new Date(date+'T00:00:00Z');if(!title||!person||!type||[title,person,type].some(x=>x.length>100)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(d.valueOf())||d.toISOString().slice(0,10)!==date||!Number.isInteger(reminder_days)||reminder_days<0||reminder_days>365)return null;return {title,person,date,type,reminder_days};}
export function createCloudApp(pool,{secureCookies=true}={}) {
 const app=express();app.use(express.json({limit:'64kb'}));
 const all=async(sql,args=[]) => (await pool.query(sql,args)).rows;
 const one=async(sql,args=[]) => (await all(sql,args))[0];
 const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
 app.use(wrap(async(req,res,next)=>{const token=cookie(req);if(token)req.user=await one('SELECT users.id,users.name,users.email,users.role,users.budget FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=$1 AND sessions.expires>$2',[hash(token),Date.now()]);next()}));
 const auth=(req,res,next)=>req.user?next():res.status(401).json({error:'Please log in to continue.'});
 const admin=(req,res,next)=>req.user?.role==='admin'?next():res.status(403).json({error:'Admin access only.'});
 async function startSession(res,id){const token=randomBytes(32).toString('hex');await pool.query('INSERT INTO sessions(token,user_id,expires) VALUES($1,$2,$3)',[hash(token),id,Date.now()+7*86400000]);res.setHeader('Set-Cookie',`giftora=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureCookies?'; Secure':''}`)}
 app.post('/api/register',wrap(async(req,res)=>{const name=clean(req.body.name),email=clean(req.body.email).toLowerCase(),password=req.body.password;if(!name||name.length>80||!emailOk(email)||email.length>254||typeof password!=='string'||password.length<6||password.length>100)return res.status(400).json({error:'Enter your name, a valid email, and a password of at least 6 characters.'});let user;try{user=await one('INSERT INTO users(name,email,password) VALUES($1,$2,$3) RETURNING id,name,email,role,budget',[name,email,await bcrypt.hash(password,10)])}catch(e){if(e.code==='23505')return res.status(400).json({error:'An account with this email already exists.'});throw e}await startSession(res,user.id);res.json({user})}));
 app.post('/api/login',wrap(async(req,res)=>{const user=await one('SELECT * FROM users WHERE email=$1',[clean(req.body.email).toLowerCase()]);if(!user||typeof req.body.password!=='string'||!(await bcrypt.compare(req.body.password,user.password)))return res.status(401).json({error:'Invalid email or password.'});await startSession(res,user.id);const {password,...safe}=user;res.json({user:safe})}));
 app.post('/api/logout',wrap(async(req,res)=>{const token=cookie(req);if(token)await pool.query('DELETE FROM sessions WHERE token=$1',[hash(token)]);res.setHeader('Set-Cookie',`giftora=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureCookies?'; Secure':''}`);res.json({ok:true})}));
 app.get('/api/me',auth,(req,res)=>res.json({user:req.user}));
 app.put('/api/profile',auth,wrap(async(req,res)=>{const name=clean(req.body.name),budget=Number(req.body.budget);if(!name||name.length>80||!Number.isFinite(budget)||budget<0||budget>100000000)return res.status(400).json({error:'Enter a valid name and non-negative budget.'});res.json({user:await one('UPDATE users SET name=$1,budget=$2 WHERE id=$3 RETURNING id,name,email,role,budget',[name,budget,req.user.id])})}));
 app.get('/api/gifts',auth,wrap(async(req,res)=>res.json(await all('SELECT * FROM gifts WHERE user_id=$1 ORDER BY id DESC',[req.user.id]))));
 app.post('/api/gifts',auth,wrap(async(req,res)=>{const g=validateGift(req.body);if(!g)return res.status(400).json({error:'Please complete all gift fields with a valid price.'});res.json(await one('INSERT INTO gifts(user_id,name,recipient,occasion,category,price,notes,purchased) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',[req.user.id,g.name,g.recipient,g.occasion,g.category,g.price,g.notes,g.purchased]))}));
 app.put('/api/gifts/:id',auth,wrap(async(req,res)=>{const g=validateGift(req.body);if(!g)return res.status(400).json({error:'Please complete all gift fields with a valid price.'});const r=await one('UPDATE gifts SET name=$1,recipient=$2,occasion=$3,category=$4,price=$5,notes=$6,purchased=$7 WHERE id=$8 AND user_id=$9 RETURNING *',[g.name,g.recipient,g.occasion,g.category,g.price,g.notes,g.purchased,req.params.id,req.user.id]);if(!r)return res.status(404).json({error:'Gift not found.'});res.json(r)}));
 app.delete('/api/gifts/:id',auth,wrap(async(req,res)=>{const r=await one('DELETE FROM gifts WHERE id=$1 AND user_id=$2 RETURNING id',[req.params.id,req.user.id]);res.status(r?200:404).json(r?{ok:true}:{error:'Gift not found.'})}));
 app.get('/api/occasions',auth,wrap(async(req,res)=>res.json(await all('SELECT * FROM occasions WHERE user_id=$1 ORDER BY date',[req.user.id]))));
 app.post('/api/occasions',auth,wrap(async(req,res)=>{const o=validateOccasion(req.body);if(!o)return res.status(400).json({error:'Please enter a valid occasion, date and reminder.'});res.json(await one('INSERT INTO occasions(user_id,title,person,date,type,reminder_days) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[req.user.id,o.title,o.person,o.date,o.type,o.reminder_days]))}));
 app.put('/api/occasions/:id',auth,wrap(async(req,res)=>{const o=validateOccasion(req.body);if(!o)return res.status(400).json({error:'Please enter a valid occasion, date and reminder.'});const r=await one('UPDATE occasions SET title=$1,person=$2,date=$3,type=$4,reminder_days=$5 WHERE id=$6 AND user_id=$7 RETURNING *',[o.title,o.person,o.date,o.type,o.reminder_days,req.params.id,req.user.id]);if(!r)return res.status(404).json({error:'Occasion not found.'});res.json(r)}));
 app.delete('/api/occasions/:id',auth,wrap(async(req,res)=>{const r=await one('DELETE FROM occasions WHERE id=$1 AND user_id=$2 RETURNING id',[req.params.id,req.user.id]);res.status(r?200:404).json(r?{ok:true}:{error:'Occasion not found.'})}));
 app.get('/api/products',auth,wrap(async(req,res)=>{const products=await all('SELECT * FROM products ORDER BY id');const reviews=await all('SELECT id,product_id,author,rating,text FROM reviews ORDER BY id');res.json(products.map(p=>({...p,reviews:reviews.filter(r=>r.product_id===p.id)})))}));
 app.post('/api/products/:id/reviews',auth,wrap(async(req,res)=>{const rating=Number(req.body.rating),text=clean(req.body.text);if(!await one('SELECT id FROM products WHERE id=$1',[req.params.id]))return res.status(404).json({error:'Product not found.'});if(!Number.isInteger(rating)||rating<1||rating>5||!text||text.length>500)return res.status(400).json({error:'Add a rating and review (up to 500 characters).'});await pool.query('INSERT INTO reviews(product_id,author,rating,text) VALUES($1,$2,$3,$4)',[req.params.id,req.user.name,rating,text]);res.json({ok:true})}));
 app.get('/api/admin',auth,admin,wrap(async(req,res)=>res.json({users:await all('SELECT id,name,email,role FROM users ORDER BY id DESC'),sales:await all('SELECT id,seller,buyer,product,revenue,cost,revenue-cost AS profit FROM demo_sales ORDER BY id DESC'),sellers:await all('SELECT seller,COUNT(*)::integer AS orders,SUM(revenue) AS revenue,SUM(revenue-cost) AS profit FROM demo_sales GROUP BY seller ORDER BY revenue DESC')})));
 app.use((err,req,res,next)=>{console.error('Cloud API error:',err.message);if(!res.headersSent)res.status(500).json({error:'The service could not complete the request.'})});
 return app;
}
