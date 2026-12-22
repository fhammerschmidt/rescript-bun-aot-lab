import assert from 'node:assert/strict';

export function verifyStdlibReceipt(receipt) {
  assert.equal(receipt.buildMode, 'rescript-build-stdlib', 'ReScript stdlib build provenance missing');
  assert.match(receipt.runtimePackage ?? '', /^[a-f0-9]{64}$/, 'Pinned runtime package SHA256 missing');
  assert(typeof receipt.runtimeVersion === 'string' && receipt.runtimeVersion.trim().length > 0, 'Runtime version missing');
  const js = {
    name: 'bench',
    sources: [{dir: 'src'}],
    'package-specs': {module: 'esmodule', 'in-source': true},
    suffix: '.mjs',
    dependencies: [],
  };
  assert.deepEqual(receipt.projectConfigs, {js, ts: {...js, 'compiler-flags': ['-bs-emit-ts']}}, 'ReScript project configuration mismatch');
  return {
    buildMode: receipt.buildMode,
    runtimePackage: receipt.runtimePackage,
    runtimeVersion: receipt.runtimeVersion,
  };
}
