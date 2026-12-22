import assert from 'node:assert/strict';

export function verifyTsnToolchain(result) {
  assert.equal(result?.version, 'tsn 0.5.3', 'TSN compiler version mismatch');
  assert.equal(result.compilerSha256, '0f0455d3f79e058ca716fc827a1d96d5de4026eea1f31608578c997929da5cf2', 'TSN binary pin mismatch');
  assert.equal(result.toolchainCommit, '3b39eae573689c86474d15df37dbf401b2514909', 'TSN source revision mismatch');
  assert.deepEqual(result.compilerFlags, ['--release','--strip','--no-cache'], 'TSN compiler flags mismatch');
}

export function tsnNativeLane(q, lane, receipt) {
  const sha256 = value => /^[a-f0-9]{64}$/.test(value ?? '');
  const sourceKey = {'rescript-js':'js','rescript-ts':'ts','rescript-ts-erased':'erased'}[lane];
  return q?.mode === 'native-aot' &&
    q.check?.errors === 0 &&
    q.native?.kind === 'elf-x86-64' &&
    q.native?.backend === 'c-release' &&
    /Machine:\s+Advanced Micro Devices X86-64/.test(q.native.elf ?? '') &&
    typeof q.native.dependencies === 'string' &&
    !/Shared library: \[(?:libnode|libv8|libjavascriptcore|libquickjs|libhermes)/i.test(q.native.dependencies) &&
    sha256(q.native.sha256) && sha256(q.sourceSha256) && sha256(q.driverSha256) &&
    (!sourceKey || q.sourceSha256 === receipt[sourceKey]) &&
    Number.isInteger(q.executableBytes) && q.executableBytes > 0;
}
