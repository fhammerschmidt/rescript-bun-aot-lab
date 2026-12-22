const labels={"native-c":"Native C","node-js-jit":"Node · JS JIT","bun-js-jit":"Bun · JS JIT","bun-js-aot":"Bun · JS AOT","bun-ts-aot":"Bun · TS AOT"};
const color=id=>id==="native-c"?"native":id==="node-js-jit"?"node":id.includes("jit")?"jit":id.includes("-ts-")?"typed":"js";
const $=id=>document.getElementById(id);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const format=(v,suffix)=>Number.isFinite(v)?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(v)+suffix:"—";
export function render(data,revision){
 if(!["complete","partial"].includes(data.status)){$("run-status").textContent=data.note||"Waiting for verified measurements.";return;}
 $("run-status").textContent=`${data.hardware.cpu} · ${data.runs} launches per lane/profile · exact ReScript ${data.commit.slice(0,7)} · ${data.hardware.driver||"software renderer"} / Xvfb`;
 const source=$("run-link");source.hidden=false;source.href=data.runURL;
 if(data.profileReceipts){$("run-status").textContent=data.note; source.textContent="Paced raw artifact ↗";source.href=data.profileReceipts.paced.runURL;const stress=el("a","","Stress raw artifact ↗");stress.href=data.profileReceipts.stress.runURL;source.after(stress); }
 const failed=(data.preflight||[]).flatMap(p=>p.lanes.filter(l=>!l.ok).map(l=>p.driver+" · "+labels[l.id]+": "+l.reason));
 if(failed.length){const note=el("p","footnote","Graphics compatibility preflight: "+failed.join("; ")+(data.profileReceipts?". Each chart compares only lanes on its own runner and renderer.":". All plotted timings use the same selected renderer."));$("run-status").after(note);}
 const cards=[
  ["First frame","Paced scene · median launch → first swap","paced","ttfpMs","median"," ms"],
  ["Input response","Paced scene · median keydown command → post-EndDrawing marker","paced","inputMs","median"," ms"],
  ["Frame interval","Paced scene · p95 frame interval","paced","frameMs","p95"," ms"],
  ["Stress frame interval","Uncapped 20k particles · p95 frame interval","stress","frameMs","p95"," ms"],
  ["Long frames","Uncapped 20k particles · frames over 20 ms","stress","over20MsPct",null,"%"],
  ["Stress first frame","Uncapped scene · median launch → first swap","stress","ttfpMs","median"," ms"]
 ];
 for(const [title,subtitle,profile,field,stat,suffix] of cards){
  const card=el("article","panel render-chart"),body=el("div","panel-body"),graph=el("div","bar-grid");
  const receipt=data.profileReceipts?.[profile];
  body.append(el("h3","",title),el("p","chart-help",subtitle+" · lower is better"+(field==="inputMs"?" · bars require all launches to capture input":"")));
  if(receipt)body.append(el("p","footnote",receipt.driver+" · "+receipt.cpu));
  const rows=Object.entries(labels).map(([id,label])=>{const s=data.summary[id]?.[profile],metric=s?.[field];return {id,label,value:stat?metric?.[stat]:metric,count:field==="inputMs"&&s?.ttfpMs?(metric?.count??0):null,reason:s?.reason}});
  const max=Math.max(1,...rows.map(x=>Number.isFinite(x.value)&&(field!=="inputMs"||x.count===data.runs)?x.value:0));
  for (const x of rows){const row=el("div","bar-row"),track=el("div","track");if(Number.isFinite(x.value)&&(field!=="inputMs"||x.count===data.runs)){const fill=el("div","fill "+color(x.id));fill.style.width=(100*x.value/max)+"%";track.append(fill)}else track.append(el("span","missing",x.reason||(Number.isFinite(x.value)?"Partial capture":"No verified events")));const label=el("span","bar-name",x.label),num=el("span","bar-number",format(x.value,suffix));if(x.count!=null){const count=el("small","route",x.count+"/"+data.runs+" captured");count.style.display="block";label.append(count);}row.append(label,track,num);graph.append(row);}
  graph.setAttribute("role","img");graph.setAttribute("aria-label",title+": "+rows.map(x=>x.label+" "+format(x.value,suffix)+(x.count!=null?" ("+x.count+"/"+data.runs+" captured)":"")).join("; "));
  body.append(graph);card.append(body);$("charts").append(card);
 }
 if(data.screenshot){$("scene").src="scene.png?v="+encodeURIComponent(revision);$("scene-panel").hidden=false;if(data.screenshotProfile)$("scene-caption").textContent="Separate untimed capture on "+data.profileReceipts[data.screenshotProfile].driver+"."; }
}
