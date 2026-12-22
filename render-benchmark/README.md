# Raylib responsiveness benchmark

One particle scene, five lanes: native C, ReScript JS with Node and Bun JIT, and ReScript JS/TS with Bun AOT. JS lanes share a Node-API renderer and reuse a packed Int32Array; native C calls the same renderer directly. Frame checksums must match.

Graphics preflight probes llvmpipe, then softpipe if a lane fails. Only one renderer is used for timed comparisons; incompatible lanes are explicit and get no fabricated timing. CI runs the independent `render.yml` workflow on one Xvfb/Mesa software-rendered display. Five rotated launches per lane/profile:

- Paced: 2,000 particles at 60 FPS, keyboard interaction.
- Stress: 20,000 particles, uncapped.

Time to first rendered frame is process launch to the stdout marker after the first buffer swap. Frame times include simulation, packing, drawing and presentation/pacing. Input is injected with XTest and measured to the next frame marker. These are software-rendered, submitted-frame proxies, not physical monitor/input-to-photon timing. No timing is inferred for failed input injection or builds. The screenshot is a separate, untimed native launch.

On Linux with raylib build dependencies (see workflow), use `bash benchmarks/prepare-current.sh`, `bash benchmarks/install-bun.sh "$PWD/.toolchain/bun"`, `bash render-benchmark/build.sh`, then `xvfb-run -a node render-benchmark/measure.mjs`. Inspect the current workflow artifact for raw timings and the frame image.
