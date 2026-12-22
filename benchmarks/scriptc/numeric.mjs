import fs from 'node:fs';
import {resolve,dirname,join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url)),bench=dirname(here),out=resolve(process.env.NUMERIC_OUT||join(here,'.numeric'));
const scriptc=process.env.SCRIPTC?resolve(process.env.SCRIPTC):'scriptc';
const names=[
 ['rescript-ts','generated/ts/Kernel.mts',/^export function mix\(/m,/^export function makeRows\(/m],
 ['rescript-ts-erased','generated/ts-erased/Kernel.mts',/^export function mix\(/m,/^export function makeRows\(/m],
 ['rescript-js','generated/js/Kernel.mjs',/^function mix\(/m,/^function makeRows\(/m],
 ['handwritten-ts','handwritten.ts',/^const mask = /m,/^type Row=/m],
 ['handwritten-ts-erased','.handwritten/handwritten-erased.ts',/^const mask = /m,/^function makeRows\(/m],
 ['handwritten-js','handwritten-js.mjs',/^const MASK = /m,/^function makeRows\(/m],
];
const sha=s=>createHash('sha256').update(s).digest('hex');
const result={compilerOptions:{strict:true,noImplicitAny:false},notes:"Only exact numeric/mix source slices; added export for ReScript JS. All six use identical checker setting. Native LLVM IR generated with release optimization.",lanes:{}};
const checks=[['1','0'],['100','13'],['1000','42'],['20000','1023']];
const driver=fs.readFileSync(join(bench,'driver.mjs'),'utf8').replace(/const names=\[.*\];/,'const names=["numeric"];');
function cmd(c,a,cwd){const p=spawnSync(c,a,{cwd,encoding:'utf8',timeout:120000,maxBuffer:40*1024*1024});return {status:p.status,stdout:p.stdout||'',stderr:p.stderr||''}}
fs.mkdirSync(out,{recursive:true});
const ref=join(out,'reference');fs.mkdirSync(ref,{recursive:true});
fs.copyFileSync(join(bench,'handwritten.ts'),join(ref,'kernel.ts'));
fs.writeFileSync(join(ref,'entry.mjs'),driver.replace('./kernel.mjs','./kernel.ts'));
const expected=checks.map(args=>JSON.parse(cmd(process.execPath,['entry.mjs','check',...args],ref).stdout).rows[0].checksum);
for(const [name,path,start,end] of names){
 const dir=join(out,name);fs.mkdirSync(dir,{recursive:true});const source=fs.readFileSync(join(bench,path),'utf8'),first=source.search(start),last=source.search(end);
 if(first<0||last<=first)throw Error('slice markers not found: '+path);
 const original=source.slice(first,last),body=original+(name==='rescript-js'?'\nexport { numeric };\n':'');
 const kernel='kernel'+extname(path);fs.writeFileSync(join(dir,kernel),body);fs.writeFileSync(join(dir,'entry.mjs'),driver.replace('./kernel.mjs','./'+kernel));
 fs.writeFileSync(join(dir,'tsconfig.json'),JSON.stringify({compilerOptions:result.compilerOptions}));
 const row=result.lanes[name]={sourceSha256:sha(source),sliceSha256:sha(original),kernel:body};
 row.coverage=cmd(scriptc,['coverage','entry.mjs','--print=diagnostics','--fail-on=node-islands'],dir);
 if(row.coverage.status!==0)continue;
 row.build=cmd(scriptc,['build','entry.mjs','--backend=llvm','--optimization=release','-o','program'],dir);
 if(row.build.status!==0)continue;
 row.elf=fs.readFileSync(join(dir,'program')).subarray(0,4).toString('hex')==='7f454c46';
 if(!row.elf)continue;
 row.expected=expected;row.actual=checks.map(args=>JSON.parse(cmd('./program',['check',...args],dir).stdout).rows[0].checksum);row.correct=row.actual.every((x,i)=>x===expected[i]);
 const ir=fs.readFileSync(join(dir,'entry.ll'),'utf8');row.llvmSha256=sha(ir);
 const parts=(ir.match(/^define [^\n]*?_numeric\([^\n]*\n[\s\S]*?^}/gm)||[]).filter(x=>x.startsWith('define internal double @sc_f_')||x.startsWith('define internal double @sc_bf_'));
 row.llvmFunctions=parts.map(p=>({signature:p.split('\n')[0],lines:p.split('\n').length,calls:(p.match(/\bcall\b/g)||[]).length,dynamicCalls:(p.match(/\bcall\b[^\n]*@(?:scr_js_|sc_rc_)/g)||[]).length,excerpt:p.split('\n').slice(0,69).join('\n')}));
}
const valid=Object.entries(result.lanes).filter(([_,v])=>v.correct);
const stats=xs=>{const x=xs.slice().sort((a,b)=>a-b);return {median:x[(x.length-1)>>1],p95:x[Math.ceil(x.length*.95)-1]}};
for(let i=0;i<15;i++){
 const args=['bench','20000',String(42+i%11),'3','8'];
 const expect=JSON.parse(cmd(process.execPath,['entry.mjs',...args],ref).stdout).rows[0];
 for(const [name,row] of valid.map((_,j)=>valid[(i+j)%valid.length])){
  const d=JSON.parse(cmd('./program',args,join(out,name)).stdout),v=d.rows[0];
  const ok=v.expected===expect.expected&&v.checksum===expect.checksum&&v.elapsedMs>0;
  if(!ok)throw Error('timed checksum mismatch '+name);
  (row.raw??=[]).push({i,...v,maxRSS:d.maxRSS});
 }
}
for(const [_,row] of valid)row.timing={runs:row.raw.length,throughputUnitsPerSec:stats(row.raw.map(x=>x.throughputUnitsPerSec)),elapsedMs:stats(row.raw.map(x=>x.elapsedMs)),maxRSSKiB:stats(row.raw.map(x=>x.maxRSS))};
fs.writeFileSync(join(out,'receipt.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(result.lanes).map(([k,v])=>[k,{coverage:v.coverage.status,build:v.build?.status,correct:v.correct,llvm:v.llvmFunctions?.map(x=>x.signature)}])),null,2));
