import assert from 'node:assert';
import { parseRoute, edgeAllowed } from '../src/shared/route.mjs';
assert.deepEqual(parseRoute('20261230T1408Z_coordinator-to-executor_brief.yaml'), { fromRole: 'coordinator', toRole: 'executor' });
assert.equal(parseRoute('random.md'), null);
assert.equal(edgeAllowed([['coordinator','executor']], 'coordinator', 'executor'), true);
assert.equal(edgeAllowed([['coordinator','executor']], 'reviewer', 'executor'), false);
console.log('route tests passed');
