import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import handler from '../api/[...path].js';

test('Vercel catch-all routes login and health through the bridge', async () => {
  const password = await bcrypt.hash('admin1', 4);
  const bridge = http.createServer(async (req, res) => {
    let body = ''; for await (const chunk of req) body += chunk;
    const { query } = JSON.parse(body);
    let rows;
    if (query.includes('FROM demo_sales ORDER BY')) rows = Array.from({ length: 5 }, (_, id) => ({ id }));
    else if (query === 'SELECT * FROM users WHERE email=$1') rows = [{ id: 1, email: 'admin@gmail.com', role: 'admin', password }];
    else if (query.startsWith('INSERT INTO sessions')) rows = [];
    else throw new Error(`Unexpected query: ${query}`);
    res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ rows }));
  });
  await new Promise(resolve => bridge.listen(0, '127.0.0.1', resolve));
  process.env.GIFTORA_BRIDGE_URL = `http://127.0.0.1:${bridge.address().port}`;
  process.env.GIFTORA_BRIDGE_KEY = 'test-key'; process.env.ADMIN_PASSWORD = 'admin1';
  const server = http.createServer((req, res) => {
    req.query = { path: req.url.slice('/api/'.length).split('/') };
    res.status = code => { res.statusCode = code; return res; };
    res.json = data => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(data)); };
    res.send = data => res.end(data);
    handler(req, res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    const status = await fetch(`${url}/api/status`);
    assert.match(await status.text(), /Database connected/);
    const login = await fetch(`${url}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({email:'admin@gmail.com',password:'admin1'}) });
    assert.equal(login.status, 200);
    assert.equal((await login.json()).user.role, 'admin');
    assert.match(login.headers.get('set-cookie'), /HttpOnly/);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => bridge.close(resolve));
  }
});
