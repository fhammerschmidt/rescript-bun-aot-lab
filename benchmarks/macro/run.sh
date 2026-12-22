#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
name="${1:?workload required}"
root="$PWD"
target="$root/.work/macro/$name"
node benchmarks/macro/setup.mjs "$name" "$target"
cd "$target"
# The existing runners use a common fixed schedule, independently timed
# processes, a correctness oracle and rotating lane order.
export BENCH_CALIBRATED=0 JS_BASELINES=1 BENCHMARK_CURRENT=1
for key in n warmups repetitions sampleRuns compileTrials; do
  value=$(node -p "require('./benchmarks/calibration.json').$key")
  case "$key" in
    n) export N="$value" ;;
    warmups) export WARMUPS="$value" ;;
    repetitions) export REPS="$value" ;;
    sampleRuns) export RUNS="$value" ;;
    compileTrials) export COMPILE_TRIALS="$value" ;;
  esac
done
bash benchmarks/prepare-current.sh
node "$root/benchmarks/macro/$name/verify.mjs" "$target" | tee benchmarks/generated/upstream-verification.json
node "$root/benchmarks/macro/record.mjs" "$root/benchmarks/macro/$name" "$target"
mkdir -p .work/current
# Preserve explicit engine failures. A compiler's unsupported workload must
# not invalidate output from the other engines.
for engine in bun node porffor hermes perry scriptc tsn; do
  echo "::group::$name / $engine"
  status=0
  CURRENT_OUT="$PWD/.work/current/$engine" bash benchmarks/run-current.sh "$engine" || status=$?
  mkdir -p ".work/current/$engine"
  printf '%s\n' "$status" > ".work/current/$engine/exit-code"
  echo "::endgroup::"
done
node "$root/docs/generate-macro-data.mjs" --validate "$name" "$target" "https://github.com/${GITHUB_REPOSITORY:-fhammerschmidt/rescript-bun-aot-lab}/actions/runs/${GITHUB_RUN_ID:-local}"
