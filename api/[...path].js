import pg from 'pg';
import { createCloudApp, initializeCloud } from '../server/cloud.js';

let appPromise;
export default async function handler(req,res) {
  if (!appPromise) {
    appPromise = (async()=>{
      const connectionString=process.env.DATABASE_URL || process.env.POSTGRES_URL;
      if (!connectionString || !process.env.ADMIN_PASSWORD) throw new Error('Database or admin configuration is missing.');
      const pool=new pg.Pool({connectionString,max:3,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});
      try { await initializeCloud(pool,process.env.ADMIN_PASSWORD); return createCloudApp(pool); }
      catch(e) { await pool.end(); throw e; }
    })().catch(e=>{appPromise=null;throw e});
  }
  try { const app=await appPromise; return app(req,res); }
  catch(e) { console.error('GIFTORA initialization failed:',e.message);return res.status(503).json({error:'GIFTORA is not configured yet. The owner must connect the cloud database and set the admin password.'}); }
}
