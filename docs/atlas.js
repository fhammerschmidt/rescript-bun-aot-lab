(() => {
const runs=window.LAB_RUNS;
const provenance=window.LAB_PROVENANCE;
const $=id=>document.getElementById(id);
const labels={numeric:'Numeric',records:'Record access',variants:'Variants',ast:'Recursive AST',tail:'Tail recursion',closures:'Closures',states:'Immutable state',options:'Options/results',collections:'Collections',ui:'UI reconciliation'};
const names={'handwritten-ts':'Agent-written TS','handwritten-js':'Agent-written JS','rescript-js':'ReScript → JS','rescript-ts':'ReScript → TS','rescript-ts-erased':'Same TS, types erased','handwritten-ts-aot':'Agent-written TS · AOT','handwritten-js-aot':'Agent-written JS · AOT','rescript-js-aot':'ReScript → JS · AOT','rescript-ts-aot':'ReScript → TS · AOT','rescript-ts-erased-aot':'Same TS, types erased · AOT','handwritten-ts-jit':'Agent-written TS · JIT','rescript-js-jit':'ReScript → JS · JIT','handwritten-ts-typed-aot':'Agent-written TS · typed AOT','rescript-ts-typed-aot':'ReScript → TS · typed AOT','rescript-ts-erased-js-aot':'Same TS, types erased · AOT'};
const metrics={throughput:'Execution throughput',startupMs:'Cold startup',readyMs:'Ready sentinel',processWallMs:'Process wall time',maxRSSKiB:'Peak RSS',compileMs:'Compilation time',executableBytes:'Executable size'};
const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const format=(v,m)=>v==null?'—':m==='throughput'?(v>=1e6?fmt.format(v/1e6)+' M':v>=1e3?fmt.format(v/1e3)+' k':fmt.format(v)):m==='maxRSSKiB'?fmt.format(v/1024)+' MiB':m==='executableBytes'?(v>=1048576?fmt.format(v/1048576)+' MiB':fmt.format(v/1024)+' KiB'):fmt.format(v)+' ms';
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!=null)a.textContent=txt;return a;};
const color=id=>id.includes('jit')?'jit':id.includes('erased')?'erased':id.includes('rescript-ts')?'typed':id.includes('rescript-js')?'js':id.includes('handwritten-js')?'handwritten-js':'';
let active=0;
function options(s,entries,selected){s.replaceChildren(...entries.map(([v,t])=>{let o=el('option','',t);o.value=v;return o}));if(entries.some(x=>x[0]===selected))s.value=selected;}
function setRun(i){
 active=i;const r=runs[i];[...$('run-tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));
 const info=el('div');info.append(el('h3','',r.title),el('p','',r.status==='pending'?'Awaiting verified results · ReScript '+r.commit.slice(0,7):r.version+' · ReScript '+r.commit.slice(0,7)+' · '+r.hardware.cpu+' · '+r.settings.runs+' trials'));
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
 if(r.status==='pending'){graph.setAttribute('aria-label','Benchmarks pending');graph.replaceChildren(el('p','footnote','The current run has not finished yet. No older measurements are shown.'));$('data-table').replaceChildren();$('chart-help').textContent='Waiting for the current run';return}
 $('chart-help').textContent=metric==='throughput'?'Higher is faster · workload operations/second':metric==='executableBytes'?'File size only · excludes shared libraries':metric==='readyMs'?'Time until stdout ready marker':'Lower is better';
 const values=Object.entries(r.pipelines).map(([id,p])=>{const v=metric==='executableBytes'?p.executableBytes:metric==='throughput'?p.summary.throughput?.[key]?.[stat]:p.summary[metric]?.[stat];return {id,name:names[id]||id,v:Number.isFinite(v)?v:null,reason:p.reason||'Not measured'}});
 const max=Math.max(...values.map(x=>x.v||0),1);graph.setAttribute('aria-label',`${r.title}: ${metrics[metric]}, ${stat}, ${labels[key]}. `+values.map(x=>x.name+': '+format(x.v,metric)).join('; '));
 const tbl=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody');hr.append(el('th','','Pipeline'),el('th','','Value'));head.append(hr);tbl.append(head);
 for(const x of values){const row=el('div','bar-row'),track=el('div','track');if(x.v!=null){const fill=el('div','fill '+color(x.id));fill.style.width=(100*x.v/max)+'%';track.append(fill)}else{track.append(el('div','missing',x.reason))}row.append(el('span','bar-name',x.name),track,el('span','bar-number',format(x.v,metric)));grid.append(row);const line=el('tr');line.append(el('td','',x.name),el('td','',x.v==null?x.reason:String(Math.round(x.v*100)/100)+(metric==='throughput'?' ops/s':metric==='maxRSSKiB'?' KiB':metric==='executableBytes'?' bytes':' ms')));body.append(line)}
 tbl.append(body);$('data-table').replaceChildren(tbl);const axis=el('div','axis');axis.append(el('span','','0'),el('span','',format(max/2,metric)),el('span','',format(max,metric)));graph.replaceChildren(grid,axis);
}
$('baseline-provenance').textContent='Agent-written TS: model '+(provenance.typescript.model||'not recorded')+' · reasoning effort '+(provenance.typescript.reasoningEffort||'not recorded')+'.';
$('revision').textContent='ReScript emitter '+runs[0].commit.slice(0,7)+(runs.every(r=>r.sameRunner===true)?' · One runner, sequential measurements':' · Separate runners; cross-engine comparisons are provisional');
runs.forEach((r,i)=>{const b=el('button','',r.short);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>setRun(i));$('run-tabs').append(b)});
['metric','stat','workload'].forEach(id=>$(id).addEventListener('change',render));setRun(0);
})();
