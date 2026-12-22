# Benchmark protocol

Ten workloads, four input pairs gate every pipeline against the same oracle, then 15 fresh processes with three warmups and eight timed repetitions. Each measured checksum must agree. Median and nearest-rank p95 are calculated within a single engine/host, alongside startup, peak RSS, file size and compile time where measurable. No failed pipeline is plotted as zero. Typed vs same-body erased TS isolates annotations when both compile; JS and agent-written comparisons may also differ in structure.

Run `prepare-current.sh` once, then `run-current.sh <engine>`. All engine versions are pinned by the install scripts. Generated inputs and raw measurements are uploaded by CI, not committed. The dashboard's compact data is regenerated with `node docs/generate-data.mjs <artifact-directory> <run-url>`; extracted artifact folders must be named `bun`, `porffor`, `hermes`, `perry`, and `scriptc`.
