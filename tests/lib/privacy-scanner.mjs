import crypto from 'node:crypto';

export const PRIVACY_SALT = 'agent-relay-kit-public-scan-v1';

export const BANNED_HASHES = new Set([
  '10bb5e7f122d2ba9d4bc4c7a58f6d89774e35ae5640996d140901cdb27f869a7',
  '123a8ff5175cf5896439c2abc0e71ded0a93bc14dc988b2e4903b5b7fe62cffd',
  '2636a6e84b6aed2a434382736d046ec7fe39b0ee5e388046a061894ce96710e1',
  '509e7dc494788765327c89a6c027ce5c49ef163f88921c4fd386a78a6d89747b',
  '5e5b7595a60429fa213d635fb7fd8d5f13c111c4a27929587154743321cc67ab',
  '8976e7b5048f42b84610ec417ef6862199e846733d3a0d0dde228f025bc2b03b',
  '9bb3b57839eb9c21531cad61938df958b891a7ad6fe1291b2c244f80e9cd867c',
  'b98a63d71c1db2100ea0909db9725c088494cbee2249960169acb25f92a6181f',
  'bdad7950a980afdd6c324b7df3201eb16f2e6d464557975d8e58ee149cf38a87',
  'c1e416892fcd0ae703b8647bf29fb32d9a8dfa5b7dfa2c3452a46b1eb9e9dfdf',
]);

export const BANNED_LENGTHS = [5, 6, 7, 8, 9];

export function normalizeAlnum(text) {
  return String(text ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function privacyHash(value, salt = PRIVACY_SALT) {
  return crypto.createHash('sha256').update(`${salt}:${String(value).toLowerCase()}`).digest('hex');
}

export function scanText(text, hashes = BANNED_HASHES, lengths = BANNED_LENGTHS, salt = PRIVACY_SALT) {
  const normalized = normalizeAlnum(text);
  const hits = [];
  for (const length of lengths) {
    for (let index = 0; index + length <= normalized.length; index += 1) {
      const candidate = normalized.slice(index, index + length);
      if (hashes.has(privacyHash(candidate, salt))) {
        hits.push({ offset: index, length });
      }
    }
  }
  return hits;
}
