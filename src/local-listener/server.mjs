import http from 'node:http';
import { spawn } from 'node:child_process';

const token = process.env.AGENT_RELAY_TOKEN;
if (!token) throw new Error('AGENT_RELAY_TOKEN is required');
const commands = {
  // Allowlisted templates only. Payload text is passed as one argument, never to a shell.
  'headless-cli': ['claude', ['-p', '{prompt}', '--output-format', 'json', '--max-turns', '1']]
};
const server = http.createServer((req, res) => {
  if (req.method !== 'POST' || req.headers.authorization !== `Bearer ${token}`) {
    res.writeHead(401).end('unauthorized'); return;
  }
  let body = '';
  req.on('data', c => { body += c; if (body.length > 65536) req.destroy(); });
  req.on('end', () => {
    const { adapter, prompt } = JSON.parse(body || '{}');
    const template = commands[adapter];
    if (!template || typeof prompt !== 'string') { res.writeHead(400).end('bad request'); return; }
    const [cmd, args] = template;
    const child = spawn(cmd, args.map(a => a.replace('{prompt}', prompt)), { shell: false, timeout: 600000 });
    let out = '', err = '';
    child.stdout.on('data', d => out += d); child.stderr.on('data', d => err += d);
    child.on('close', code => {
      res.writeHead(code === 0 ? 200 : 502, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ code, out, err }));
    });
  });
});
server.listen(Number(process.env.PORT || 8787), '127.0.0.1');
