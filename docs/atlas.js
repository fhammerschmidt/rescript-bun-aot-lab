(() => {
"use strict";
const runs = window.LAB_RUNS;
const $ = id => document.getElementById(id);
const labels = {numeric:"Numeric",records:"Record access",variants:"Variants",ast:"Recursive AST",tail:"Tail recursion",closures:"Closures",states:"Immutable state",options:"Options/results",collections:"Collections",ui:"UI reconciliation"};
const names = {"handwritten-ts-aot":"Handwritten TS · AOT","rescript-js-aot":"ReScript JS · AOT","rescript-ts-aot":"ReScript TS · AOT","rescript-js-jit":"ReScript JS · JIT","handwritten-ts-jit":"Handwritten TS · JIT","rescript-ts-erased-aot":"ReScript TS · erased","rescript-ts-internal-erased-aot":"ReScript TS · internal erasure","handwritten-ts":"Handwritten TS","rescript-js":"ReScript JS","rescript-ts":"ReScript TS","rescript-ts-erased":"ReScript TS · erased","handwritten-ts-erased-js-aot":"Handwritten TS → JS","rescript-ts-erased-js-aot":"ReScript TS → JS","rescript-ts-hermes-transform-aot":"ReScript TS → Hermes transform"};
const colors=["#d63e45","#466cba","#167b6e","#a96a19","#8459a3","#24708a"];
for(const [suffix,label] of [["baseline","default"],["lto","LTO"],["native","native CPU"],["lto-native","LTO + CPU"]]){
 names["rescript-ts-"+suffix]="ReScript TS · "+label;
 names["rescript-ts-erased-"+suffix]="Erased TS · "+label;
}
names["rescript-ts-no-opt-types"]="ReScript TS · no type optimization";
names["rescript-ts-patched-typed"]="ReScript TS · patched typed";
names["rescript-ts-erased-isolated"]="Erased TS · default";
names["rescript-ts-erased-static-builtins"]="Erased TS · matched builtins";
for(const [mode,label] of [["typed-wrapped","Typed TS · matched scope"],["erased-wrapped","Erased TS · matched scope"],["typed-script-wrapped","Typed TS · script"],["erased-script-wrapped","Erased TS · script"],["typed-wrapped-noinline","Typed TS · no inline"],["erased-wrapped-noinline","Erased TS · no inline"]])names["scope-"+mode]=label;
Object.assign(names, {"handwritten-ts-erased":"Handwritten TS · erased","handwritten-ts-erased-aot":"Handwritten TS · erased AOT","handwritten-ts-erased-jit":"Handwritten TS · erased JIT","handwritten-ts-internal-erased-aot":"Handwritten TS · internal erasure","handwritten-ts-erased-js-aot":"Handwritten TS → JS","handwritten-js":"Handwritten JS","handwritten-js-aot":"Handwritten JS · AOT","handwritten-js-jit":"Handwritten JS · JIT"});
const fmt = new Intl.NumberFormat("en-US",{maximumFractionDigits:2});
const n = (v,metric) => v == null ? "—" : metric==="throughput" ? (v>=1e6?fmt.format(v/1e6)+" M":v>=1e3?fmt.format(v/1e3)+" k":fmt.format(v)) : metric==="maxRSSKiB" ? fmt.format(v/1024)+" MiB" : metric==="executableBytes" ? (v>=1048576?fmt.format(v/1048576)+" MiB":fmt.format(v/1024)+" KiB") : fmt.format(v)+" ms";
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!=null)a.textContent=txt;return a;};
const metrics={throughput:"Execution throughput",startupMs:"Cold startup",readyMs:"Ready sentinel",processWallMs:"Process wall time",maxRSSKiB:"Peak RSS",compileMs:"Compilation time",executableBytes:"Executable file size"};
const colorsFor=id=>id.includes("jit")?"jit":(id.includes("erased")||id.includes("hermes-transform")||id.includes("no-opt-types"))?"erased":(id.includes("rescript-ts")||id.startsWith("scope-typed"))?"typed":id.includes("rescript-js")?"js":id.includes("handwritten-js")?"handwritten-js":"";
let active=0;
function ratio(run,key){const pair=run.erasure;if(!pair)return null;return run.pipelines[pair[0]].summary.throughput[key].median/run.pipelines[pair[1]].summary.throughput[key].median}
function findings(){
 const box=$("findings-cards");box.replaceChildren();
 const bun=runs.slice(0,2).flatMap(r=>Object.keys(labels).map(k=>ratio(r,k)));
 const por=runs.filter(r=>r.engine==="Porffor"&&r.erasure);const pr=por.flatMap(r=>Object.keys(labels).map(k=>ratio(r,k)));
 const hermes=runs.find(r=>r.engine==="Static Hermes");const perry=runs.find(r=>r.engine==="Perry");const script=runs.find(r=>r.short==="scriptc · numeric");
 function card(cls,tag,title,body){let a=el("article","card "+cls);a.append(el("div","tag",tag),el("h3","",title),el("p","",body));box.append(a)}
 card("","Bun · two independent runs",Math.min(...bun).toFixed(2)+"–"+Math.max(...bun).toFixed(2)+"×","Typed vs physically erased output: no consistent throughput advantage. Timing varies by workload and host.");
 if(por.length)card("green","Porffor · two native runs",Math.min(...pr).toFixed(2)+"–"+Math.max(...pr).toFixed(2)+"×","Typed medians exceed physical erasure across both runs. In the tuning run, LTO + native CPU adds ~7% geometric-mean throughput to typed code; type optimization has a larger effect.");
 card("blue","Static Hermes · typed experiment",runs.some(r=>r.short==="Hermes · typed probe")?"1 / 10 kernels":hermes?"160 checks":"Pending","Stock typed TS fails in TypedLib. A local parser patch enables numeric code; the other nine typed workloads still fail. Scope-matched numeric throughput is parity. The untyped TS transform remains a distinct control.");
 if(perry)card("","Perry · native LLVM","Mixed","All six native inputs pass; typed records and options improve, but variants and immutable states regress by roughly 70%.");
 if(script)card("green","scriptc · isolated native numeric","2.99×","Same-body typed vs erased numeric, repeated with a 3.35× result. The original full typed suite failed strict checking; the fixed emitter now passes all ten scriptc workloads, ~6× geometric-mean over ordinary emitted JS.");
}
function options(s,entries,selected){s.replaceChildren(...entries.map(([v,t])=>{let o=el("option","",t);o.value=v;return o}));if(entries.some(x=>x[0]===selected))s.value=selected}
function setRun(i){
 active=i;const r=runs[i];[...$("run-tabs").children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i?"true":"false"));
 const meta=$("run-meta");const info=el("div");info.append(el("h3","",r.title),el("p","",r.version+" · "+r.hardware.cpu+" · "+r.hardware.logical+" logical CPUs · "+r.hardware.os+" "+r.hardware.arch+" · "+r.settings.runs+" trials"));
 const source=el("a","","Raw summary ↗");source.href=r.url;meta.replaceChildren(info,source);
 const available=Object.keys(metrics).filter(k=>k==="executableBytes"?Object.values(r.pipelines).some(p=>p.executableBytes!=null):Object.values(r.pipelines).some(p=>p.summary[k]!=null));
 options($("metric"),available.map(k=>[k,metrics[k]]),$("metric").value);options($("workload"),Object.entries(labels).filter(([k])=>!r.workloads||r.workloads.includes(k)),$("workload").value);render();
}
function render(){
 const r=runs[active], metric=$("metric").value,stat=$("stat").value,key=$("workload").value;
 $("workload-control").hidden=metric!=="throughput";$("stat").disabled=metric==="executableBytes";
 const help=metric==="throughput"?"Higher is faster · workload operations/second":metric==="executableBytes"?"File size only · excludes shared libraries; JIT has no executable":metric==="readyMs"?"Lower is faster · time until stdout ready marker (not startup + exit)":metric==="processWallMs"?"Lower is faster · complete process duration": "Lower is better · "+(metric==="maxRSSKiB"?"peak resident memory":"milliseconds");
 $("chart-help").textContent=help;
 const values=Object.entries(r.pipelines).map(([id,p])=>{let v=metric==="executableBytes"?p.executableBytes:metric==="throughput"?p.summary.throughput?.[key]?.[stat]:p.summary[metric]?.[stat];return {id,name:names[id]||id,v:Number.isFinite(v)?v:null,unavailable:p.unavailable?.[key]||"not available"}});
 const max=Math.max(...values.map(x=>x.v||0),1), graph=$("graph"), grid=el("div","bar-grid");
 graph.setAttribute("aria-label",r.title+": "+metrics[metric]+", "+stat+(metric==="throughput"?", "+labels[key]:"")+". "+values.map(x=>x.name+": "+n(x.v,metric)).join("; "));
 const tbl=el("table"),thead=el("thead"),tr=el("tr");tr.append(el("th","","Pipeline"),el("th","","Value"));thead.append(tr);tbl.append(thead);const tbody=el("tbody");
 for(const x of values){const row=el("div","bar-row");const track=el("div","track"); if(x.v!=null){const fill=el("div","fill "+colorsFor(x.id));fill.style.width=(100*x.v/max)+"%";track.append(fill)}else{track.append(el("div","missing",x.unavailable))}row.append(el("span","bar-name",x.name),track,el("span","bar-number",n(x.v,metric)));grid.append(row);const line=el("tr");line.append(el("td","",x.name),el("td","",x.v==null?x.unavailable:String(Math.round(x.v*100)/100)+(metric==="throughput"?" ops/s":metric==="maxRSSKiB"?" KiB":metric==="executableBytes"?" bytes":" ms")));tbody.append(line)}
 tbl.append(tbody);$("data-table").replaceChildren(tbl);
 const axis=el("div","axis");axis.append(el("span","","0"),el("span","",n(max/2,metric)),el("span","",n(max,metric)));graph.replaceChildren(grid,axis);
 $("run-footnote").textContent=r.note;
}
function erasure(){
 const tested=runs.filter(r=>r.erasure),legend=$("erasure-key");legend.replaceChildren();
 tested.forEach((r,i)=>{let item=el("span"),sw=el("i","swatch");sw.style.background=colors[i];item.append(sw,document.createTextNode(r.short));legend.append(item)});
 const ratios=tested.flatMap(r=>Object.keys(labels).map(k=>ratio(r,k))),range=Math.max(.45,...ratios.map(r=>Math.abs(r-1)+.13));const cap=Math.ceil(range*10)/10;
 const box=$("erasure-chart");box.replaceChildren();
 for(const [key,name] of Object.entries(labels)){const row=el("div","ratio-row"),lanes=el("div","ratio-lanes");row.append(el("div","ratio-name",name),lanes);for(const [i,r] of tested.entries()){const v=ratio(r,key),end=50+(v-1)/cap*50,lane=el("div","ratio-lane"),seg=el("span","ratio-segment"),label=el("span","ratio-label",v.toFixed(2)+"×");seg.style.left=Math.min(50,end)+"%";seg.style.width=Math.abs(end-50)+"%";seg.style.background=colors[i];label.style.left=v>=1?end+1+"%":end-1+"%";if(v<1)label.style.transform="translateX(-100%)";lane.setAttribute("aria-label",name+" "+r.short+": "+v.toFixed(3)+" times erased throughput");lane.append(seg,label);lanes.append(lane)}box.append(row)}
 const axis=el("div","ratio-axis");axis.append(el("span","",(1-cap).toFixed(2)+"×"),el("span","","1.00× · parity"),el("span","",(1+cap).toFixed(2)+"×"));box.append(axis);
}
options($("workload"),Object.entries(labels),"numeric");
runs.forEach((r,i)=>{const b=el("button","",r.short);b.type="button";b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>setRun(i));$("run-tabs").append(b)});
["metric","stat","workload"].forEach(id=>$(id).addEventListener("change",render));
findings();erasure();setRun(0);
})();
