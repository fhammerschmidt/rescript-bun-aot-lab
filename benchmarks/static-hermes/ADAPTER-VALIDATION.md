# Adapter validation (not Hermes native execution)

The exact native harness was fetched from commit 843575e4b617694d0226c1d8e87768227dc6e2b2 and passed Node 24.24.0 syntax validation. Extracted its adapter and driver unchanged, added only a Node `print` shim instead of compiling with an unavailable local shermes binary, and executed three actual source bodies:

| Input | Four input pairs × ten kernel checks | Measured-seed checksum series | Runtime seed |
|---|---|---|---:|
| Exact #9211 generated JS `js.mjs` | pass | pass | 123 |
| Exact #9211 physically erased TS `ts-erased.mts` | pass | pass | 827 |
| Handwritten TS stripped with Node | pass | pass | 436 |

Source body checks agree with the original handwritten module loaded directly under Node. This verifies the standalone module adaptation and dynamic-seed checker, not Hermes execution or performance; the native CI experiment remains the required proof. The first official source tarball download was truncated during executor reconnection, and the local environment still lacked CMake, Ninja, clang and GNU time. No fallback engine is called Static Hermes. 
