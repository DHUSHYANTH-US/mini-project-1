import { readFileSync, writeFileSync } from 'node:fs';

const raw = process.argv[2];
if (!raw) {
  console.error('Usage: npm run android:config -- http://YOUR_COMPUTER_IP:3001');
  process.exit(1);
}
let url;
try { url = new URL(raw); } catch { console.error('Please enter a valid URL, for example http://192.168.1.10:3001'); process.exit(1); }
if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash || ['localhost','127.0.0.1','::1','[::1]'].includes(url.hostname)) {
  console.error('Use an http(s) server origin without a path or credentials. Do not use localhost: it points to the phone itself.');
  process.exit(1);
}
const path = 'capacitor.config.json';
const config = JSON.parse(readFileSync(path, 'utf8'));
config.server = { url: url.origin, cleartext: url.protocol === 'http:', errorPath: 'connection-error.html' };
writeFileSync(path, JSON.stringify(config, null, 2) + '\n');
console.log(`Android server set to ${url.origin}. Now run npm run android:sync and rebuild the APK.`);
if (url.protocol === 'http:') console.log('WARNING: HTTP is unencrypted. Use only on a trusted private network for demos; use HTTPS for a hosted server.');
