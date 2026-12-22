import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
const pins=JSON.parse(readFileSync(new URL("../benchmarks/tooling/pins.json",import.meta.url)));
const [file,runURL]=process.argv.slice(2);
const r=JSON.parse(readFileSync(resolve(file)));
assert.equal(r.schema,2);assert.equal(r.complete,true);
assert.deepEqual(r.upstream,pins.upstream);assert.deepEqual(r.port,pins.port);
assert.equal(r.source.files,pins.upstream.files);assert.equal(r.source.implementations,pins.upstream.implementations);
assert.equal(r.source.sha256,pins.upstream.sourceSha256);assert.equal(r.source.lockSha256,pins.upstream.lockSha256);assert.equal(r.source.localArchive,false);
assert.equal(r.runId,runURL.split("/").at(-1));assert.equal(r.samples,pins.samples);
assert.deepEqual(r.versions,{ts7:"Version "+pins.typescript,ts6:"Version "+pins.typescript6,bun:pins.bun,prettier:pins.prettier,node:"v"+pins.node,pnpm:pins.pnpm});
assert(r.hardware.cpu&&r.hardware.logical>0&&r.hardware.os==="linux"&&r.hardware.arch==="x64");
const tools=["ts7","bun","ts6"],platforms=["ios","android","web"];
assert.equal(r.controls.length,9);
for(const tool of tools)for(const platform of platforms)assert.equal(r.controls.filter(x=>x.tool===tool&&x.platform===platform&&x.detected&&x.status!==0).length,1);
const series=[];
function summarize(metric,tool,scope){
 const rows=r.raw.filter(x=>x.metric===metric&&x.tool===tool&&x.scope===scope);
 assert.equal(rows.length,pins.samples,metric+" "+tool+" "+scope);
 assert.equal(new Set(rows.map(x=>x.sample)).size,pins.samples);
 assert(rows.every(x=>x.valid&&x.status===0&&Number.isFinite(x.ms)&&x.ms>0));
 if(metric==="transpile")assert(rows.every(x=>x.inputFiles===pins.upstream.implementations&&x.emittedFiles>=x.inputFiles*.99));
 if(metric.startsWith("format"))assert(rows.every(x=>x.inputFiles===pins.upstream.files));
 if(metric==="format-write")assert(rows.every(x=>x.alternateFiles>=x.inputFiles*.9&&x.dirtyFiles>=x.inputFiles*.99&&x.changedFiles>=x.dirtyFiles&&x.changedFiles<=x.inputFiles));
 if(metric==="format-clean-check")assert(rows.every(x=>x.dirtyControlDetected===true));
 const ms=rows.map(x=>x.ms).sort((a,b)=>a-b);
 series.push({metric,tool,scope,median:ms.length%2?ms[(ms.length-1)/2]:(ms[ms.length/2-1]+ms[ms.length/2])/2,p95:ms[Math.ceil(ms.length*.95)-1]});
}
for(const tool of tools){for(const p of platforms)summarize("typecheck-clean",tool,p);for(const edit of ["leaf implementation","shared public type"])summarize("typecheck-edit",tool,edit);}
summarize("transpile","bun","tracked implementation files");
for(const tool of ["bun","prettier"]){summarize("format-write",tool,"same dirty source");summarize("format-clean-check",tool,"own formatted source");}
assert.equal(r.raw.length,series.length*pins.samples);
writeFileSync(new URL("./tooling/data.json",import.meta.url),JSON.stringify({status:"complete",upstream:r.upstream,port:r.port,source:r.source,versions:r.versions,hardware:r.hardware,samples:r.samples,series,runURL})+"\n");
