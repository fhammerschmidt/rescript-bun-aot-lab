const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text)a.textContent=text;return a;};
const names={ts7:"TS 7",ts6:"TS 6",bun:"Bun",prettier:"Prettier"};
const sections=[
 ["01 / CHECK","Clean typecheck","typecheck-clean",["ios","android","web"],"Three actual platform tsconfigs. No emit, no incremental cache."],
 ["02 / EDIT","Incremental feedback","typecheck-edit",["leaf implementation","shared public type"],"Web compiler cache primed; only the affected edit is timed."],
 ["03 / EMIT","Source → JavaScript","transpile",["tracked implementation files"],"Bun no-bundle transpilation. No Metro bundling or runtime correctness claim."],
 ["04 / FORMAT","Format and check",["format-write","format-clean-check"],["same dirty source","own formatted source"],"Identical alternate-style source for writes, checked file by file; clean checks use each formatter’s own output."]
];
function ms(v){return v>=1000?(v/1000).toFixed(2)+" s":Math.round(v)+" ms"}
function render(data){
 if(data.status!=="complete"){ $("baseline-status").textContent="Revalidating…";return;}
 $("baseline-status").textContent="Verified · "+data.samples+" samples";
 $("port-status").textContent=data.port?"Pinned port":"Awaiting equivalent port";
 $("machine").textContent=data.hardware.cpu;
 $("raw").href=data.runURL;$("raw").textContent="Verified benchmark run ↗";
 function draw(){
  const stat=$("stat").value;$("charts").replaceChildren();
  for(const [index,title,metric,scopes,description] of sections){
   const card=el("article","chart");card.append(el("div","chart-index",index),el("h3","",title),el("p","",description));
   for(const scope of scopes){
    const rows=data.series.filter(s=>(Array.isArray(metric)?metric.includes(s.metric):s.metric===metric)&&s.scope===scope);
    const group=el("div","bar-group");group.append(el("h4","",scope));
    const max=Math.max(...rows.map(s=>s[stat]),1);
    for(const s of rows){
     const bar=el("div","bar"),track=el("div","bar-track"),fill=el("div","bar-fill "+s.tool);
     fill.style.width=(100*s[stat]/max)+"%";track.append(fill);
     bar.append(el("span","",names[s.tool]),track,el("span","bar-value",ms(s[stat])));bar.setAttribute("aria-label",names[s.tool]+" "+ms(s[stat]));group.append(bar);
    }card.append(group);
   }$("charts").append(card);
  }
 }$("stat").addEventListener("change",draw);draw();
}
try{const r=await fetch("./data.json?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error(r.status);render(await r.json());}catch(e){$("baseline-status").textContent="Awaiting verified data";console.error(e)}

async function renderPaired(){
 const response=await fetch("./paired-data.json?v="+Date.now(),{cache:"no-store"});
 if(!response.ok)return;
 const d=await response.json();if(d.schema!==3||d.status!=="complete")return;
 $("paired-status").textContent=d.samples+" rotated samples on one "+d.hardware.cpu+". Medians only; three samples do not establish tail latency.";
 const pair=(metric,scope="all")=>["original","port"].map(lane=>d.series.find(s=>s.lane===lane&&s.metric===metric&&s.scope===scope).median);
 const [realOriginal,realPort]=pair("real-project"),[prodOriginal,prodPort]=pair("production-only"),[leafOriginal,leafPort]=pair("incremental","leaf");
 const change=(a,b)=>Math.abs((b-a)/a*100).toFixed(1)+"% "+(b>a?"slower":"faster");
 const finding=$("paired-finding");finding.replaceChildren();
 for(const [label,detail] of [["Full shipped check",change(realOriginal,realPort)],["Production-only",change(prodOriginal,prodPort)],["Warm leaf edit",(leafOriginal/leafPort).toFixed(1)+"× faster"]]){const card=el("div","finding");card.append(el("small","",label),el("strong","",detail));finding.append(card);}
 $("port-status").textContent="Verified paired run";
 $("paired-raw").href=d.runURL;$("paired-raw").textContent="Verified paired raw results ↗";
 const scope=$("paired-scope");scope.replaceChildren();
 for(const lane of ["original","port"]){
  const s=d.scopes[lane],block=el("article","chart");
  block.append(el("h3","",lane==="original"?"Original TypeScript":"ReScript + residual TypeScript"));
  block.append(el("p","",s.authored.typescript+" TS/TSX + "+s.authored.declarations+" declarations; "+s.authored.rescript+" ReScript + "+s.authored.interfaces+" interfaces (authored production source files)."));
  for(const p of ["ios","android","web"]){const v=s.platforms[p];block.append(el("p","",p+": actual TS roots "+v.realRoots.toLocaleString()+", resolved "+v.realProgram.toLocaleString()+"; production-only roots "+v.productionRoots.toLocaleString()+", resolved "+v.productionProgram.toLocaleString()));}
  scope.append(block);
 }
 const metrics=[
  ["01 / READY","Actual project check","real-project",["all"],"Actual application commands. ReScript compiles and emits, then residual TS checks three platforms. Original checks all three. Test roots in TS configs are retained."],
  ["02 / CHECK","Production-only readiness","production-only",["all"],"Explicit production roots, same platform resolver configuration. Test roots and emitted ReScript JS roots excluded, genuine runtime dependencies retained."],
  ["03 / EDIT","Incremental feedback","incremental",["no-op","leaf","shared"],"Warm web TS cache, plus incremental ReScript for the port. Equivalent leaf and shared public type edits. Not the full three-platform gate."],
  ["04 / FORMAT","Formatting","format-write",["all"],"All authored production source files, deliberately dirtied with leading whitespace. Own language formatter; source sizes differ."],
  ["05 / VERIFY","Format clean check","format-check",["all"],"Each formatter checks its own output. All files changed during dirty write and negative checks detected bad formatting."]
 ];
 function drawPaired(){
  const target=$("paired-charts");target.replaceChildren();const stat="median";
  for(const [index,title,metric,scopes,description] of metrics){
   const card=el("article","chart");card.append(el("div","chart-index",index),el("h3","",title),el("p","",description));
   for(const name of scopes){
    const rows=d.series.filter(s=>s.metric===metric&&s.scope===name);
    const group=el("div","bar-group");if(name!=="all")group.append(el("h4","",name));
    const max=Math.max(...rows.map(s=>s[stat]),1);
    for(const s of rows){
      const label=s.lane==="original"?"TypeScript":"ReScript + TS";
      const bar=el("div","bar"),track=el("div","bar-track"),fill=el("div","bar-fill "+(s.lane==="original"?"ts7":"rescript"));
      fill.style.width=(100*s[stat]/max)+"%";track.append(fill);bar.append(el("span","",label),track,el("span","bar-value",ms(s[stat])));bar.setAttribute("aria-label",label+" "+ms(s[stat]));group.append(bar);
      if(s.phaseMedian&&Object.keys(s.phaseMedian).length>1)group.append(el("p","phase-times",Object.entries(s.phaseMedian).map(([k,v])=>k+" "+ms(v)).join(" · ")));
    }card.append(group);
   }target.append(card);
  }
 }
 drawPaired();
}
try{await renderPaired()}catch(e){console.error(e)}
