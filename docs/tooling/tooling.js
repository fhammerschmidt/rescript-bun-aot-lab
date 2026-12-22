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
