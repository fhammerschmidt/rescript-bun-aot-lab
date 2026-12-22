# Native smoke (alpha-28)

Actual official Linux-x64 archive downloaded and SHA-256 verified against the immutable release digest. `porf --version` printed `alpha 28 (728a70c 2026-12-16)`. Host Linux x86-64 kernel 6.18.64, Debian GCC 14.2.0-19.

An initial compile hit EROFS creating /home/agent/.cache/porffor/build. The subsequent run set HOME and XDG_CACHE_HOME to writable scratch. The unchanged original TypeScript program:

```ts
const n: number = Number(process.argv[2] || 1); console.log(n + 41)
```

Actual `porf native smoke.ts -o smoke` output reported 35,220ms to compile 13/13 C units, 169ms native linking, 36.9s overall, 1.3MB. `file smoke` returned ELF 64-bit LSB PIE x86-64, dynamically linked (Linux loader), BuildID 04a0daa82f7728707784dbfd5bc090c7064a5625, not stripped. Actual `./smoke 1` printed 42 and exited 0. No VM or ordinary bundled runtime invocation used. Full throughput comparison has not yet been claimed.

For read-only HOME environments: `mkdir -p "$PWD/home" "$PWD/cache"; HOME="$PWD/home" XDG_CACHE_HOME="$PWD/cache" porf native smoke.ts -o smoke`. CI's default writable home does not require this workaround. Initial all-kernel pilot compile attempts failed for the same EROFS; not evidence of kernel semantic incompatibility.
