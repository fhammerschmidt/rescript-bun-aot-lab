(() => {
const runs=[...window.LAB_RUNS];
if(!runs.some(r=>r.engine==='TSN'))runs.push({engine:'TSN',short:'TSN',title:'TSN',commit:runs[0].commit,status:'pending',url:runs[0].url,pipelines:{},note:'TSN was not measured in this historical artifact. No measurements are inferred.'});
if(!runs.some(r=>r.engine==='Node.js'))runs.push({engine:'Node.js',short:'Node.js',title:'Node.js',commit:runs[0].commit,status:'pending',url:runs[0].url,pipelines:{},note:'Node.js was not measured in this historical artifact. No Node.js values are inferred from Bun or other engines.'});
const provenance=window.LAB_PROVENANCE;
const $=id=>document.getElementById(id);
const labels={numeric:'Numeric',records:'Record access',variants:'Variants',ast:'Recursive AST',tail:'Tail recursion',closures:'Closures',states:'Immutable state',options:'Options/results',collections:'Collections',ui:'UI reconciliation'};
const names={'handwritten-ts':'Agent-written TS','handwritten-js':'Agent-written JS','rescript-js':'ReScript → JS','rescript-ts':'ReScript → TS','rescript-ts-erased':'Same TS, types erased','handwritten-ts-aot':'Agent-written TS · AOT','handwritten-js-aot':'Agent-written JS · AOT','rescript-js-aot':'ReScript → JS · AOT','rescript-ts-aot':'ReScript → TS · AOT','rescript-ts-erased-aot':'Same TS, types erased · AOT','handwritten-ts-jit':'Agent-written TS · JIT','rescript-js-jit':'ReScript → JS · JIT','handwritten-js-jit':'Agent-written JS · JIT','rescript-ts-jit':'ReScript → TS · JIT','handwritten-ts-typed-aot':'Agent-written TS · typed AOT','rescript-ts-typed-aot':'ReScript → TS · typed AOT','rescript-ts-erased-js-aot':'Same TS, types erased · AOT'};
const metrics={throughput:'Execution throughput',startupMs:'Cold startup',readyMs:'Ready sentinel',processWallMs:'Process wall time',maxRSSKiB:'Peak RSS',compileMs:'Compilation time',executableBytes:'Executable size'};
const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const format=(v,m)=>v==null?'—':m==='throughput'?(v>=1e6?fmt.format(v/1e6)+' M':v>=1e3?fmt.format(v/1e3)+' k':fmt.format(v)):m==='maxRSSKiB'?fmt.format(v/1024)+' MiB':m==='executableBytes'?(v>=1048576?fmt.format(v/1048576)+' MiB':fmt.format(v/1024)+' KiB'):fmt.format(v)+' ms';
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!=null)a.textContent=txt;return a;};
const color=(id,engine)=>engine==='Node.js'?'node':id.includes('jit')?'jit':id.includes('erased')?'erased':id.includes('rescript-ts')?'typed':id.includes('rescript-js')?'js':id.includes('handwritten-js')?'handwritten-js':'';
let active=0;
function options(s,entries,selected){s.replaceChildren(...entries.map(([v,t])=>{let o=el('option','',t);o.value=v;return o}));if(entries.some(x=>x[0]===selected))s.value=selected;}
function setRun(i){
 active=i;const r=runs[i];[...$('run-tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));
 const info=el('div');info.append(el('h3','',r.title),el('p','',r.status==='pending'?(['Node.js','TSN'].includes(r.engine)?'No verified '+r.engine+' measurements · ReScript ':'Awaiting verified results · ReScript ')+r.commit.slice(0,7):r.version+' · ReScript '+r.commit.slice(0,7)+' · '+r.hardware.cpu+' · '+r.settings.runs+' trials'));
 const source=el('a','','Benchmark run ↗');source.href=r.url;$('run-meta').replaceChildren(info,source);
 const available=Object.keys(metrics).filter(k=>k==='executableBytes'?Object.values(r.pipelines).some(p=>p.executableBytes!=null):Object.values(r.pipelines).some(p=>p.summary[k]!=null));
 options($('metric'),(available.length?available:['throughput']).map(k=>[k,metrics[k]]),$('metric').value);
 options($('workload'),Object.entries(labels),$('workload').value);render();
}
function render(){
 const r=runs[active],metric=$('metric').value,stat=$('stat').value,key=$('workload').value;
 $('workload-control').hidden=metric!=='throughput';$('stat').disabled=metric==='executableBytes'||r.status==='pending';$('metric').disabled=r.status==='pending';$('workload').disabled=r.status==='pending';
 const graph=$('graph'),grid=el('div','bar-grid');
 $('run-footnote').textContent=r.note;
 if(r.status==='pending'){graph.setAttribute('aria-label','Benchmarks pending');graph.replaceChildren(el('p','footnote',['Node.js','TSN'].includes(r.engine)?'No verified '+r.engine+' measurements in the current dataset. New results will appear when the shared benchmark finishes.':'The current run has not finished yet. No older measurements are shown.'));$('data-table').replaceChildren();$('chart-help').textContent='Waiting for the current run';return}
 $('chart-help').textContent=metric==='throughput'?'Higher is faster · workload operations/second':metric==='executableBytes'?'File size only · excludes shared libraries':metric==='readyMs'?'Time until stdout ready marker':'Lower is better';
 const values=Object.entries(r.pipelines).map(([id,p])=>{const v=metric==='executableBytes'?p.executableBytes:metric==='throughput'?p.summary.throughput?.[key]?.[stat]:p.summary[metric]?.[stat];return {id,name:names[id]||id,v:Number.isFinite(v)?v:null,reason:p.reason||'Not measured'}});
 const max=Math.max(...values.map(x=>x.v||0),1);graph.setAttribute('aria-label',`${r.title}: ${metrics[metric]}, ${stat}, ${labels[key]}. `+values.map(x=>x.name+': '+format(x.v,metric)).join('; '));
 const tbl=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody');hr.append(el('th','','Pipeline'),el('th','','Value'));head.append(hr);tbl.append(head);
 for(const x of values){const row=el('div','bar-row'),track=el('div','track');if(x.v!=null){const fill=el('div','fill '+color(x.id,r.engine));fill.style.width=(100*x.v/max)+'%';track.append(fill)}else{track.append(el('div','missing',x.reason))}row.append(el('span','bar-name',x.name),track,el('span','bar-number',format(x.v,metric)));grid.append(row);const line=el('tr');line.append(el('td','',x.name),el('td','',x.v==null?x.reason:String(Math.round(x.v*100)/100)+(metric==='throughput'?' ops/s':metric==='maxRSSKiB'?' KiB':metric==='executableBytes'?' bytes':' ms')));body.append(line)}
 tbl.append(body);$('data-table').replaceChildren(tbl);const axis=el('div','axis');axis.append(el('span','','0'),el('span','',format(max/2,metric)),el('span','',format(max,metric)));graph.replaceChildren(grid,axis);
}
$('baseline-provenance').textContent='Agent-written TS: model '+(provenance.typescript.model||'not recorded')+' · reasoning effort '+(provenance.typescript.reasoningEffort||'not recorded')+'.';
const complete=runs.filter(r=>r.status==='complete');
$('trial-count').textContent=String(complete[0]?.settings?.runs??7);
const matched=complete.length>1&&complete.every(r=>r.sameRunner===true);
const stdlib=matched&&complete.length===7&&complete.every(r=>r.protocol==='same-runner-calibrated-v4'&&r.buildMode==='rescript-build-stdlib'&&r.runtimePackage===complete[0].runtimePackage);
const calibrated=matched&&complete.every(r=>['same-runner-calibrated-v2','same-runner-calibrated-v3','same-runner-calibrated-v4'].includes(r.protocol));
const calibratedVersion=stdlib?'v4':complete.every(r=>r.protocol==='same-runner-calibrated-v3')?'v3':'v2';
const badge=$('build-status');
badge.classList.toggle('verified-build',stdlib);
badge.textContent=stdlib?'Verified stdlib build · ReScript runtime '+complete[0].runtimeVersion+' · real rescript build with cross-module inline':complete.length?'Previous isolated-kernel baseline · without the ReScript v13 stdlib. These measurements do not represent the new stdlib build.':'Waiting for the verified ReScript v13 stdlib build.';
$('revision').textContent='ReScript emitter '+runs[0].commit.slice(0,7)+(calibrated?' · One runner, sequential calibrated workloads ('+calibratedVersion+')':matched?' · One runner, sequential measurements (v1)':complete.length?' · Separate runners; cross-engine comparisons are provisional':' · Waiting for a verified current benchmark');
runs.forEach((r,i)=>{const b=el('button',r.engine==='Node.js'?'node-tab':'',r.short);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>setRun(i));$('run-tabs').append(b)});

function compare(){
 const controls=$('compare-controls'),graph=$('compare-graph'),details=$('compare-details');
 controls.hidden=!matched;details.hidden=!matched;
 if(!matched){
  $('compare-status').textContent='Cross-engine chart unavailable: this dataset does not have a shared-runner receipt.';
  graph.replaceChildren(el('p','compare-empty','Use the individual engine charts above. We do not rank measurements taken on different hosts.'));
  graph.setAttribute('aria-label','Cross-engine comparison unavailable');
  return;
 }
 const source=$('compare-form').value,key=$('compare-workload').value,stat=$('compare-stat').value;
 const baseLanes={
  'rescript-js':{'Bun':['rescript-js-aot','rescript-js-jit'],'Porffor':['rescript-js'],'Static Hermes':['rescript-js-aot'],'Perry':['rescript-js'],'scriptc':['rescript-js'],'TSN':['rescript-js'],'Node.js':['rescript-js-jit']},
  'rescript-ts-erased':{'Bun':['rescript-ts-erased-aot'],'Porffor':['rescript-ts-erased'],'Static Hermes':['rescript-ts-erased-js-aot'],'Perry':['rescript-ts-erased'],'scriptc':['rescript-ts-erased'],'TSN':['rescript-ts-erased']},
  'rescript-ts':{'Bun':['rescript-ts-aot'],'Porffor':['rescript-ts'],'Static Hermes':['rescript-ts-typed-aot'],'Perry':['rescript-ts'],'scriptc':['rescript-ts'],'TSN':['rescript-ts'],'Node.js':['rescript-ts-jit']},
  'handwritten-js':{'Bun':['handwritten-js-aot'],'Porffor':['handwritten-js'],'Static Hermes':['handwritten-js-aot'],'Perry':['handwritten-js'],'scriptc':['handwritten-js'],'TSN':['handwritten-js'],'Node.js':['handwritten-js-jit']},
  'handwritten-ts':{'Bun':['handwritten-ts-aot','handwritten-ts-jit'],'Porffor':['handwritten-ts'],'Static Hermes':['handwritten-ts-typed-aot'],'Perry':['handwritten-ts'],'scriptc':['handwritten-ts'],'TSN':['handwritten-ts'],'Node.js':['handwritten-ts-jit']}
 };
 const rows=runs.flatMap(r=>(baseLanes[source][r.engine]||[]).map(lane=>{
  const p=r.pipelines[lane],v=p?.summary?.throughput?.[key]?.[stat];
  const median=p?.summary?.throughput?.[key]?.median,reps=r.settings?.schedule?.[key]?.repetitions;
  const medianMs=p?.correct===true&&Number.isFinite(median)&&median>0&&reps?Number(r.settings.n)*reps/median*1000:null;
  return {engine:r.engine,route:lane.includes('jit')?'JIT':'AOT',medianMs,v:p?.correct===true&&Number.isFinite(v)?v:null,reason:r.status==='pending'?'Not measured in this dataset':p?.reason||'Not measured'};
 }));
 const sampleMs=rows.map(x=>x.medianMs).filter(Number.isFinite);
 const p95Note=stat==='p95'&&complete[0]?.settings?.runs<20?' · p95 is the sample maximum':'';
 $('compare-status').textContent=(calibrated?'Calibrated protocol '+calibratedVersion:'Original shared-runner protocol v1')+' · '+labels[key]+' · '+stat+' throughput, ops/s'+(calibrated&&sampleMs.length?' · Shortest median interval '+fmt.format(Math.min(...sampleMs))+ ' ms':'')+p95Note;
 const max=Math.max(1,...rows.map(x=>x.v||0)),grid=el('div','bar-grid'),table=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody');hr.append(el('th','','Execution route'),el('th','','Value'));head.append(hr);table.append(head);
 rows.forEach(x=>{
  const row=el('div','bar-row'),nm=el('span','bar-name'+(x.engine==='Node.js'?' compare-label':''),x.engine),track=el('div','track');
  nm.append(el('span','route',x.route));
  if(x.v!=null){const fill=el('div','fill '+(x.engine==='Node.js'?'node':x.route==='JIT'?'jit':'typed'));fill.style.width=(100*x.v/max)+'%';track.append(fill)}else{track.append(el('div','missing',x.reason))}
  row.append(nm,track,el('span','bar-number',format(x.v,'throughput')));grid.append(row);
  const tr=el('tr');tr.append(el('td','',x.engine+' · '+x.route),el('td','',x.v==null?x.reason:String(Math.round(x.v*100)/100)+' ops/s'));body.append(tr)
 });
 table.append(body);$('compare-table').replaceChildren(table);
 const axis=el('div','axis');axis.append(el('span','','0'),el('span','',format(max/2,'throughput')),el('span','',format(max,'throughput')));
 graph.replaceChildren(grid,axis);graph.setAttribute('aria-label',labels[key]+': '+rows.map(x=>x.engine+' '+x.route+' '+(x.v==null?x.reason:format(x.v,'throughput'))).join('; '));
}
options($('compare-workload'),Object.entries(labels),'numeric');
['compare-form','compare-workload','compare-stat'].forEach(id=>$(id).addEventListener('change',compare));
['metric','stat','workload'].forEach(id=>$(id).addEventListener('change',render));setRun(0);compare();
})();
