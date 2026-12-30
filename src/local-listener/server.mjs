import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { edgeAllowed } from '../shared/route.mjs';

const configPath = process.env.AGENT_RELAY_CONFIG || 'examples/config.example.json';
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const secret = process.env.AGENT_RELAY_SECRET;
if (!secret) throw new Error('AGENT_RELAY_SECRET is required');
let running = 0;
const maxConcurrent = config.maxConcurrent || 1;

function equal(a, b) {
  const x = Buffer.from(a || ''), y = Buffer.from(b || '');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function validSignature(body, header) {
  const digest = 'sha256=' + crypto.createHmac('sha256', secret).update(body).digest('hex');
  return equal(header, digest) || equal(header, `Bearer ${secret}`);
}
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => { body += c; if (body.length > 65536) req.destroy(); });
  req.on('end', () => {
    if (req.method !== 'POST' || !validSignature(body, req.headers['x-agent-relay-signature-256'] || req.headers.authorization)) {
      res.writeHead(401).end('unauthorized'); return;
    }
    let data;
    try { data = JSON.parse(body); } catch { res.writeHead(400).end('bad json'); return; }
    const { fileId, name, fromRole, toRole } = data;
    if (!fileId || !name || !edgeAllowed(config.allowedEdges || [], fromRole, toRole)) {
      res.writeHead(403).end('route not allowed'); return;
    }
    const adapter = config.adapters?.[toRole];
    if (!adapter?.command || !Array.isArray(adapter.args)) { res.writeHead(400).end('adapter not configured'); return; }
    if (running >= maxConcurrent) { res.writeHead(429).end('busy'); return; }
    const prompt = `Read handover file ${name} with id ${fileId}. Follow its scope, gates and stop conditions. Reply in handover.`;
    running++;
    const child = spawn(adapter.command, adapter.args.map(a => a.replace('{prompt}', prompt)), { shell: false, timeout: adapter.timeoutMs || 600000 });
    let out = '', err = '';
    child.stdout.on('data', d => out += d); child.stderr.on('data', d => err += d);
    child.on('error', e => { running--; res.writeHead(502, {'content-type':'application/json'}).end(JSON.stringify({ error: String(e) })); });
    child.on('close', code => { running--; res.writeHead(code === 0 ? 200 : 502, {'content-type':'application/json'}).end(JSON.stringify({ code, out, err })); });
  });
});
server.listen(Number(process.env.PORT || 8787), config.bind || '127.0.0.1');
