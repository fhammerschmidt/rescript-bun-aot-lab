const labels={node:"Node.js",bun:"Bun",porffor:"Porffor",hermes:"Static Hermes",perry:"Perry",scriptc:"scriptc",tsn:"TSN"};
const titles={crc32:"CRC32 · byte processing",pipeline:"Data-processing pipeline",navier:"Navier–Stokes · fluid simulation"};
const $=id=>document.getElementById(id), el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a;};
const format=(v,metric)=>!Number.isFinite(v)?"—":new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(metric==="maxRSSKiB"?v/1024:metric==="executableBytes"?v/1048576:v)+(metric==="throughput"?" /s":metric==="maxRSSKiB"||metric==="executableBytes"?" MiB":" ms");
function laneList(engine,form){
 if(engine==="node")return form==="rescript-ts-erased"?[]:[form+"-jit"];
 if(engine==="bun")return [form+"-aot",...(["rescript-js","handwritten-ts"].includes(form)?[form+"-jit"]:[])];
 if(engine==="hermes")return [form==="rescript-ts"||form==="handwritten-ts"?form+"-typed-aot":form==="rescript-ts-erased"?form+"-js-aot":form+"-aot"];
 return [form];
}
export function render(data){
 if(data.status!=="complete"){$("build-status").textContent="Waiting for the verified ReScript v13 stdlib build.";$("status").textContent=data.note||"Waiting for verified independent AOT benchmark results.";return;}
 const stdlib=data.workloads.length>0&&data.workloads.every(w=>w.protocol==="macro-fixed-v3"&&w.buildMode==="rescript-build-stdlib"&&w.runtimePackage===data.workloads[0].runtimePackage);
 const badge=$("build-status");badge.classList.toggle("verified-build",stdlib);
 badge.textContent=stdlib?"Verified stdlib build · ReScript runtime "+data.workloads[0].runtimeVersion+" · real rescript build with cross-module inline":"Previous isolated-kernel baseline · without the ReScript v13 stdlib. These measurements do not represent the new stdlib build.";
 $("status").textContent="Exact ReScript "+data.workloads[0].commit.slice(0,7)+" · seven samples per available lane";
 function draw(){
  const form=$("form").value,metric=$("metric").value,stat=$("stat").value;
  $("charts").replaceChildren();
  for(const w of data.workloads){
   const card=el("article","panel"),body=el("div","panel-body"),graph=el("div","bar-grid");
   body.append(el("h3","",titles[w.name]),el("p","chart-help",metric==="throughput"?"Higher is faster · "+w.unit+"/second":"Lower is better"+(metric==="invocationMs"?" · milliseconds per invocation":"")),el("p","footnote",w.hardware.cpu+" · n="+w.n+" · "+w.warmups+" warmups / "+w.repetitions+" repetitions"));
   const engines={...w.engines};if(!engines.tsn)engines.tsn={version:null,pipelines:{[form]:{correct:false,reason:"Not measured in this historical artifact"}}};
   const rows=Object.entries(engines).flatMap(([engine,e])=>laneList(engine,form).map(lane=>{
    const p=e.pipelines[lane],value=metric==="executableBytes"?p?.executableBytes:p?.[metric]?.[stat];
    return {engine,lane,version:e.version,value:p?.correct&&Number.isFinite(value)?value:null,reason:p?.reason||"Not measured"};
   }));
   const max=Math.max(1e-12,...rows.map(x=>x.value||0));
   for(const r of rows){
    const row=el("div","bar-row"),name=el("span","bar-name",labels[r.engine]),track=el("div","track");
    name.append(el("span","route",r.lane.includes("jit")?"JIT":"AOT"));name.title=r.version||"";
    if(r.value!=null){const fill=el("div","fill "+(r.engine==="node"?"node":r.lane.includes("jit")?"jit":"typed"));fill.style.width=(100*r.value/max)+"%";track.append(fill);}else track.append(el("span","missing",r.reason));
    row.append(name,track,el("span","bar-number",format(r.value,metric)));graph.append(row);
   }
   graph.setAttribute("role","img");graph.setAttribute("aria-label",titles[w.name]+": "+rows.map(r=>labels[r.engine]+" "+r.lane+" "+(r.value==null?r.reason:format(r.value,metric))).join("; "));
   const link=el("a","","Benchmark run ↗");link.href=w.runURL;body.append(graph,link);card.append(body);$("charts").append(card);
  }
 }
 for(const id of ["form","metric","stat"])$(id).addEventListener("change",draw);
 draw();
}
