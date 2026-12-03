import pg from 'pg';
import { createCloudApp, initializeCloud } from '../server/cloud.js';
import { createBridgePool } from '../server/bridge.js';

let appPromise;
export default async function handler(req,res) {
  const segments = req.query?.path;
  const apiPath = Array.isArray(segments) ? segments.join('/') : typeof segments === 'string' ? segments : req.url.split('?')[0].replace(/^\/api\//, '');
  // Vercel catch-all functions can rewrite req.url to their internal route.
  // Express must see the original API path. None of our endpoints use query strings.
  req.url = `/api/${apiPath}`;
  if (!appPromise) {
    appPromise = (async()=>{
      const connectionString=process.env.DATABASE_URL || process.env.POSTGRES_URL;
      if (!process.env.ADMIN_PASSWORD || (!connectionString && !process.env.GIFTORA_BRIDGE_URL)) throw new Error('Database or admin configuration is missing.');
      const pool = process.env.GIFTORA_BRIDGE_URL ? createBridgePool(process.env.GIFTORA_BRIDGE_URL,process.env.GIFTORA_BRIDGE_KEY) : new pg.Pool({connectionString,max:3,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});
      try {
        // Demo sales are inserted last during initialization; five existing rows
        // indicate a completed seed. Avoid dozens of network round trips on each
        // serverless cold start, while still initializing a new database.
        let seeded = false;
        try { const result = await pool.query('SELECT id,seller,buyer,product,revenue,cost,revenue-cost AS profit FROM demo_sales ORDER BY id DESC'); seeded = result.rows.length >= 5; } catch { /* a new database has no table yet */ }
        if (!seeded) await initializeCloud(pool,process.env.ADMIN_PASSWORD);
        return createCloudApp(pool);
      }
      catch(e) { await pool.end(); throw e; }
    })().catch(e=>{appPromise=null;throw e});
  }
  const sendStatus = data => {
    if (req.headers.accept?.includes('text/html')) return res.status(200).send(`<!doctype html><html><head><title>GIFTORA status</title></head><body><h1>GIFTORA status</h1><p>${data.ready ? 'Database connected' : 'Database connection unavailable'}</p></body></html>`);
    return res.status(200).json(data);
  };
  try { const app=await appPromise; if (apiPath === 'status') return sendStatus({ready:true}); return app(req,res); }
  catch(e) { console.error('GIFTORA initialization failed:',e.message); if (apiPath === 'status') return sendStatus({ready:false,reason: ['ENETUNREACH','ETIMEDOUT','ECONNREFUSED','ENOTFOUND','EHOSTUNREACH'].includes(e.code) ? e.code : 'configuration_or_database_error'}); return res.status(503).json({error:'GIFTORA is not configured yet. The owner must connect the cloud database and set the admin password.'}); }
}
