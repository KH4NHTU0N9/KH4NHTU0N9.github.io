import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeBeaconIntervals,
  computeSha256Hex,
  computeShannonEntropy,
  decodeTransform,
  detectMagicSignature,
  extractAndDefangIocs,
} from '../src/utils/socTools.js';

test('extractAndDefangIocs extracts and defangs IPs, URLs, domains, and hashes', () => {
  const res = extractAndDefangIocs(
    'Host 100.113.162.55 called http://network.carrier.com/api/register -> group07.iao202.local sha256 da1cc2453b72b5421f7027ba189927150bf1f4ea152b40c464c03f6ef3906c34',
  );
  assert.deepEqual(res.ips, ['100[.]113[.]162[.]55']);
  assert.deepEqual(res.urls, ['hxxp://network[.]carrier[.]com/api/register']);
  assert.ok(res.domains.includes('group07[.]iao202[.]local'));
  assert.equal(res.sha256.length, 1);
  assert.ok(res.total >= 4);
});

test('computeShannonEntropy flags high-entropy or overly long DNS subdomains', () => {
  const normal = computeShannonEntropy('abc.com');
  assert.equal(normal.flagged, false);

  const tunneled = computeShannonEntropy('laa4qhvdcrdgoy1yitmunw2z4egp3b1.group07.iao202.local');
  assert.equal(tunneled.flagged, true);
  assert.ok(tunneled.entropy > 3.5);
  assert.ok(tunneled.length > 50);
});

test('analyzeBeaconIntervals identifies periodic C2 beaconing when CV < 0.01', () => {
  const beacon = analyzeBeaconIntervals('37.0012, 36.9985, 37.0004, 37.0021, 36.9979');
  assert.equal(beacon.error, null);
  assert.equal(beacon.count, 5);
  assert.equal(beacon.isPeriodicBeacon, true);
  assert.ok(beacon.cv < 0.01);

  const human = analyzeBeaconIntervals('1.5, 45.2, 3.1, 120.8, 12.4');
  assert.equal(human.isPeriodicBeacon, false);
  assert.ok(human.cv >= 0.01);
});

test('decodeTransform decodes ROT13, Hex, Base64, and Rogue Tower XOR payloads', () => {
  assert.equal(
    decodeTransform('rot13', 'cvpbPGS{c33xno00_1_f33_h_qrnqorrs}'),
    'picoCTF{p33kab00_1_s33_u_deadbeef}',
  );
  assert.equal(decodeTransform('hex-decode', '554e41555448'), 'UNAUTH');
  assert.equal(decodeTransform('base64-decode', 'aGVsbG8='), 'hello');
  const xorDecoded = decodeTransform('xor', 'VVBVVVxeSU9GA1NECmxTB1hfa0UJRANGa1ZRVQoLAQVRTg==', '43419304');
  assert.equal(xorDecoded, 'academy{r0gu3_c3ll_t0w3r_eed3811e}');
});

test('detectMagicSignature and computeSha256Hex identify headers and digests', async () => {
  const pngSig = detectMagicSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]));
  assert.equal(pngSig.detectedType, 'PNG Image');

  const evtxSig = detectMagicSignature(new Uint8Array([0x45, 0x6c, 0x66, 0x46, 0x69, 0x6c, 0x65, 0x00]));
  assert.equal(evtxSig.detectedType, 'Windows Event Log (.evtx)');

  const hash = await computeSha256Hex(new TextEncoder().encode('test'));
  assert.equal(hash, '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08');
});
