import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

mkdirSync('data', { recursive: true });
const db = new DatabaseSync('data/giftora.sqlite');
db.exec(`PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', budget REAL NOT NULL DEFAULT 5000);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS gifts(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, recipient TEXT NOT NULL, occasion TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL, purchased INTEGER NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS occasions(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, person TEXT NOT NULL, date TEXT NOT NULL, reminder_days INTEGER NOT NULL DEFAULT 7, type TEXT NOT NULL DEFAULT 'Birthday');
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL, owner TEXT NOT NULL, company TEXT NOT NULL, icon TEXT NOT NULL, color TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), author TEXT NOT NULL, rating INTEGER NOT NULL, text TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS demo_sales(id INTEGER PRIMARY KEY, seller TEXT NOT NULL, buyer TEXT NOT NULL, product TEXT NOT NULL, revenue REAL NOT NULL, cost REAL NOT NULL);`);
const query = (sql, ...args) => db.prepare(sql).all(...args);
const one = (sql, ...args) => db.prepare(sql).get(...args);
const run = (sql, ...args) => db.prepare(sql).run(...args);
if (!one('SELECT id FROM users WHERE email = ?', 'admin@gmail.com')) run('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)', 'Giftora Admin', 'admin@gmail.com', bcrypt.hashSync('admin1', 10), 'admin');
if (!one('SELECT id FROM products LIMIT 1')) {
  const products = [
    ['Forever Rose Box','Romantic',1299,'Ananya Rao','Petal & Co.','🌹','rose'],
    ['Our Story Journal','Personalized',799,'Rohan Mehta','Little Love Co.','📔','lavender'],
    ['Cozy Date Night Kit','Experiences',1599,'Meera Kapoor','The Together Co.','🕯️','peach'],
    ['Heart Keepsake','Jewelry',999,'Aarav Shah','Moonlit Studio','💝','pink'],
    ['Memory Photo Frame','Personalized',649,'Diya Nair','Paper & Heart','🖼️','butter'],
    ['Sweet Moments Hamper','Food & Treats',1199,'Kabir Singh','The Treat House','🍫','mint']
  ];
  const insert = db.prepare('INSERT INTO products(name,category,price,owner,company,icon,color) VALUES(?,?,?,?,?,?,?)');
  products.forEach(p => insert.run(...p));
  const review = db.prepare('INSERT INTO reviews(product_id,author,rating,text) VALUES(?,?,?,?)');
  for (let id=1; id<=6; id++) { review.run(id,'A happy customer',5,['Beautifully packed and so thoughtful!','Such a lovely little surprise.','Made our day feel extra special.'][id%3]); review.run(id,'A sample customer',2,['Cute idea, but delivery was a little slow.','Lovely overall, though smaller than expected.','Nice quality, but the packaging could be better.'][id%3]); }
  const sale = db.prepare('INSERT INTO demo_sales(seller,buyer,product,revenue,cost) VALUES(?,?,?,?,?)');
  [['Ananya Rao','Priya S.','Forever Rose Box',1299,760],['Rohan Mehta','Arjun K.','Our Story Journal',799,420],['Meera Kapoor','Nisha R.','Cozy Date Night Kit',1599,950],['Aarav Shah','Vikram M.','Heart Keepsake',999,550],['Ananya Rao','Riya P.','Forever Rose Box',1299,760]].forEach(s=>sale.run(...s));
}
const app = express(); app.use(express.json({limit:'64kb'}));
const hash = s => createHash('sha256').update(s).digest('hex');
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').map(x=>x.trim().split('='))); }
function session(req,res,next) { const token=cookies(req).giftora; if(token) req.user=one('SELECT users.id,users.name,users.email,users.role,users.budget FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?',hash(token),Date.now()); next(); }
app.use(session);
const auth=(req,res,next)=>req.user?next():res.status(401).json({error:'Please log in to continue.'});
const admin=(req,res,next)=>req.user?.role==='admin'?next():res.status(403).json({error:'Admin access only.'});
function startSession(res,id){const token=randomBytes(32).toString('hex'); run('DELETE FROM sessions WHERE expires < ?',Date.now()); run('INSERT INTO sessions VALUES(?,?,?)',hash(token),id,Date.now()+7*86400000); res.setHeader('Set-Cookie',`giftora=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${process.env.NODE_ENV==='production'?'; Secure':''}`);}
const clean = v => typeof v==='string'?v.trim():'';
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
app.post('/api/register',(req,res)=>{const name=clean(req.body.name), email=clean(req.body.email).toLowerCase(), password=req.body.password; if(!name||name.length>80||!emailOk(email)||email.length>254||typeof password!=='string'||password.length<6||password.length>100) return res.status(400).json({error:'Enter your name, a valid email, and a password of at least 6 characters.'}); if(one('SELECT id FROM users WHERE email=?',email)) return res.status(400).json({error:'An account with this email already exists.'}); const id=Number(run('INSERT INTO users(name,email,password) VALUES(?,?,?)',name,email,bcrypt.hashSync(password,10)).lastInsertRowid); startSession(res,id); res.json({user:one('SELECT id,name,email,role,budget FROM users WHERE id=?',id)});});
app.post('/api/login',(req,res)=>{const user=one('SELECT * FROM users WHERE email=?',clean(req.body.email).toLowerCase()); if(!user||typeof req.body.password!=='string'||!bcrypt.compareSync(req.body.password,user.password)) return res.status(401).json({error:'Invalid email or password.'}); startSession(res,user.id); res.json({user:{id:user.id,name:user.name,email:user.email,role:user.role,budget:user.budget}});});
app.post('/api/logout',(req,res)=>{const token=cookies(req).giftora;if(token)run('DELETE FROM sessions WHERE token=?',hash(token));res.setHeader('Set-Cookie','giftora=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');res.json({ok:true});});
app.get('/api/me',auth,(req,res)=>res.json({user:req.user}));
app.put('/api/profile',auth,(req,res)=>{const name=clean(req.body.name), budget=Number(req.body.budget); if(!name||name.length>80||!Number.isFinite(budget)||budget<0||budget>100000000) return res.status(400).json({error:'Enter a valid name and non-negative budget.'}); run('UPDATE users SET name=?,budget=? WHERE id=?',name,budget,req.user.id); res.json({user:one('SELECT id,name,email,role,budget FROM users WHERE id=?',req.user.id)});});
app.get('/api/gifts',auth,(req,res)=>res.json(query('SELECT * FROM gifts WHERE user_id=? ORDER BY id DESC',req.user.id)));
function validateGift(b){const name=clean(b.name),recipient=clean(b.recipient),occasion=clean(b.occasion),category=clean(b.category),notes=clean(b.notes),price=Number(b.price); if(!name||!recipient||!occasion||!category||[name,recipient,occasion,category].some(x=>x.length>100)||notes.length>1000||b.price===''||!Number.isFinite(price)||price<0||price>100000000)return null; return {name,recipient,occasion,category,notes,price,purchased:b.purchased?1:0};}
app.post('/api/gifts',auth,(req,res)=>{const g=validateGift(req.body);if(!g)return res.status(400).json({error:'Please complete all gift fields with a valid price.'});const id=run('INSERT INTO gifts(user_id,name,recipient,occasion,category,price,notes,purchased) VALUES(?,?,?,?,?,?,?,?)',req.user.id,g.name,g.recipient,g.occasion,g.category,g.price,g.notes,g.purchased).lastInsertRowid;res.json(one('SELECT * FROM gifts WHERE id=?',id));});
app.put('/api/gifts/:id',auth,(req,res)=>{const g=validateGift(req.body);if(!g)return res.status(400).json({error:'Please complete all gift fields with a valid price.'});const r=run('UPDATE gifts SET name=?,recipient=?,occasion=?,category=?,price=?,notes=?,purchased=? WHERE id=? AND user_id=?',g.name,g.recipient,g.occasion,g.category,g.price,g.notes,g.purchased,req.params.id,req.user.id);if(!r.changes)return res.status(404).json({error:'Gift not found.'});res.json(one('SELECT * FROM gifts WHERE id=?',req.params.id));});
app.delete('/api/gifts/:id',auth,(req,res)=>{const r=run('DELETE FROM gifts WHERE id=? AND user_id=?',req.params.id,req.user.id);res.status(r.changes?200:404).json(r.changes?{ok:true}:{error:'Gift not found.'});});
app.get('/api/occasions',auth,(req,res)=>res.json(query('SELECT * FROM occasions WHERE user_id=? ORDER BY date',req.user.id)));
function validateOccasion(b){const title=clean(b.title),person=clean(b.person),date=clean(b.date),type=clean(b.type),reminder_days=Number(b.reminder_days);const d=new Date(date+'T00:00:00Z');if(!title||!person||!type||[title,person,type].some(x=>x.length>100)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(d.valueOf())||d.toISOString().slice(0,10)!==date||!Number.isInteger(reminder_days)||reminder_days<0||reminder_days>365)return null;return {title,person,date,type,reminder_days};}
app.post('/api/occasions',auth,(req,res)=>{const o=validateOccasion(req.body);if(!o)return res.status(400).json({error:'Please enter a valid occasion, date and reminder.'});const id=run('INSERT INTO occasions(user_id,title,person,date,type,reminder_days) VALUES(?,?,?,?,?,?)',req.user.id,o.title,o.person,o.date,o.type,o.reminder_days).lastInsertRowid;res.json(one('SELECT * FROM occasions WHERE id=?',id));});
app.put('/api/occasions/:id',auth,(req,res)=>{const o=validateOccasion(req.body);if(!o)return res.status(400).json({error:'Please enter a valid occasion, date and reminder.'});const r=run('UPDATE occasions SET title=?,person=?,date=?,type=?,reminder_days=? WHERE id=? AND user_id=?',o.title,o.person,o.date,o.type,o.reminder_days,req.params.id,req.user.id);if(!r.changes)return res.status(404).json({error:'Occasion not found.'});res.json(one('SELECT * FROM occasions WHERE id=?',req.params.id));});
app.delete('/api/occasions/:id',auth,(req,res)=>{const r=run('DELETE FROM occasions WHERE id=? AND user_id=?',req.params.id,req.user.id);res.status(r.changes?200:404).json(r.changes?{ok:true}:{error:'Occasion not found.'});});
app.get('/api/products',auth,(req,res)=>{const products=query('SELECT * FROM products');res.json(products.map(p=>({...p,reviews:query('SELECT * FROM reviews WHERE product_id=?',p.id)})));});
app.post('/api/products/:id/reviews',auth,(req,res)=>{const rating=Number(req.body.rating),text=clean(req.body.text);if(!one('SELECT id FROM products WHERE id=?',req.params.id))return res.status(404).json({error:'Product not found.'});if(!Number.isInteger(rating)||rating<1||rating>5||!text||text.length>500)return res.status(400).json({error:'Add a rating and review (up to 500 characters).'});run('INSERT INTO reviews(product_id,author,rating,text) VALUES(?,?,?,?)',req.params.id,req.user.name,rating,text);res.json({ok:true});});
app.get('/api/admin',auth,admin,(req,res)=>res.json({users:query('SELECT id,name,email,role FROM users ORDER BY id DESC'),sales:query('SELECT *,revenue-cost AS profit FROM demo_sales ORDER BY id DESC'),sellers:query('SELECT seller,COUNT(*) AS orders,SUM(revenue) AS revenue,SUM(revenue-cost) AS profit FROM demo_sales GROUP BY seller ORDER BY revenue DESC')}));
if(existsSync('dist')) { app.use(express.static('dist')); app.get('*',(req,res)=>res.sendFile(join(process.cwd(),'dist','index.html'))); }
const port=process.env.PORT||3001;app.listen(port,'0.0.0.0',()=>console.log(`GIFTORA running on http://localhost:${port}`));
