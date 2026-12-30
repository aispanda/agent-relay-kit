import assert from 'node:assert';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
const cfg = { bind:'127.0.0.1', maxConcurrent:1, allowedEdges:[['coordinator','executor']], adapters:{ executor:{ command:'/bin/true', args:['{prompt}'] } } };
fs.writeFileSync('/tmp/relay-test-config.json', JSON.stringify(cfg));
const env = { ...process.env, AGENT_RELAY_CONFIG:'/tmp/relay-test-config.json', AGENT_RELAY_SECRET:'test-secret', PORT:'18787' };
const child = spawn('node', ['src/local-listener/server.mjs'], { env });
await new Promise(r => setTimeout(r, 500));
async function post(body, secret='test-secret') {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const sig = 'sha256=' + crypto.createHmac('sha256', secret).update(text).digest('hex');
  return fetch('http://127.0.0.1:18787/', { method:'POST', headers:{'x-agent-relay-signature-256':sig}, body:text });
}
assert.equal((await post({fileId:'abc',name:'20261230T1408Z_coordinator-to-executor_x.md',fromRole:'coordinator',toRole:'executor'}, 'wrong')).status, 401);
assert.equal((await post('not json')).status, 400);
assert.equal((await post({fileId:'abc',name:'20261230T1408Z_reviewer-to-executor_x.md',fromRole:'reviewer',toRole:'executor'})).status, 403);
assert.equal((await post({fileId:'abc',name:'20261230T1408Z_coordinator-to-executor_x.md',fromRole:'coordinator',toRole:'executor'})).status, 202);
assert.equal((await post({fileId:'abc',name:'20261230T1408Z_coordinator-to-executor_x.md',fromRole:'coordinator',toRole:'executor'})).status, 202);
child.kill();
console.log('listener tests passed');
