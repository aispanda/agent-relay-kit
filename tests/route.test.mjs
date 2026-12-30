import assert from 'node:assert';
const parse = name => { const m = name.match(/^\d{8}T\d{4}Z_([a-z-]+)-to-([a-z-]+)_/); return m && { fromRole: m[1], toRole: m[2] }; };
assert.deepEqual(parse('20261230T1408Z_coordinator-to-executor_brief.yaml'), { fromRole: 'coordinator', toRole: 'executor' });
assert.equal(parse('random.md'), null);
console.log('route tests passed');
