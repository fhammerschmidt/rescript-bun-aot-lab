const mask = 1023;
function mix(x:number,i:number):number{return ((x*33|0)+(i*17|0)|0)+7&1023}
export function numeric(n:number,seed:number):number {let x=seed,f=0;for(let i=0;i<n;i++){x=mix(x,i);f+=x*.125}return f}
type Row={id:number,value:number,selected:boolean};
function makeRows(n:number,seed:number):Row[]{const rows:Row[]=[];for(let i=0;i<n;i++){const value=mix(seed,i);rows.push({id:i,value,selected:value%2===0})}return rows}
export function records(n:number,seed:number):number{let total=0;const rows=makeRows(n,seed);for(let i=0;i<rows.length;i++){const row=rows[i];total=mix(total,row.selected?row.value+row.id:row.value-row.id)}return total}
type Action={TAG:"Add",_0:number}|{TAG:"Sub",_0:number}|"Reset";
const actionFor=(v:number):Action=>v%3===0?{TAG:"Add",_0:v}:v%3===1?{TAG:"Sub",_0:v}:"Reset";
function step(a:Action,v:number):number{if(a==="Reset")return 0;switch(a.TAG){case "Add":return (v+a._0)&mask;case "Sub":return (v-a._0)&mask}}
export function variants(n:number,seed:number):number{let x=seed,acc=0;for(let i=0;i<n;i++){x=mix(x,i);acc=mix(acc,step(actionFor(x),acc))}return acc}
type Ast={TAG:"Lit",_0:number}|{TAG:"Plus",_0:Ast,_1:Ast}|{TAG:"Neg",_0:Ast};
function makeAst(depth:number,seed:number):Ast{if(depth<=0)return {TAG:"Lit",_0:seed};if(seed%2===0)return {TAG:"Plus",_0:makeAst(depth-1,mix(seed,depth)),_1:makeAst(depth-1,mix(seed,depth+1))};return {TAG:"Neg",_0:makeAst(depth-1,mix(seed,depth))}}
function evaluate(a:Ast):number{switch(a.TAG){case "Lit":return a._0;case "Plus":return evaluate(a._0)+evaluate(a._1);case "Neg":return -evaluate(a._0)}}
export function ast(n:number,seed:number):number{let total=0;for(let i=0;i<n;i++)total=mix(total,evaluate(makeAst(4,mix(seed,i))));return total}
export function tail(n:number,seed:number):number{let acc=seed;for(let i=0;i<n;i++)acc=mix(acc,i);return acc}
function makeValues(n:number,seed:number):number[]{const out:number[]=[];for(let i=0;i<n;i++)out.push(mix(seed,i));return out}
function checksum(values:number[]):number{let total=0;for(let i=0;i<values.length;i++)total=mix(total,values[i]);return total}
export function closures(n:number,seed:number):number{const fn=(x:number)=>mix(x,seed);return checksum(makeValues(n,seed).map(fn))}
type State={count:number,last:number,active:boolean};
function applyState(s:State,action:Action):State{const count=step(action,s.count);return {count,last:s.count,active:count%2===0}}
export function states(n:number,seed:number):number{let s:State={count:seed,last:0,active:false},result=0;for(let i=0;i<n;i++){s=applyState(s,actionFor(mix(seed,i)));result=mix(result,s.count+s.last+(s.active?1:0))}return result}
type R={TAG:"Ok",_0:number}|{TAG:"Error",_0:number};
type Nested={TAG:"Wrapped",_0:R|undefined}|"Absent";
const wrapped=(v:number):Nested=>{switch(v%4){case 0:return {TAG:"Wrapped",_0:{TAG:"Ok",_0:v}};case 1:return {TAG:"Wrapped",_0:{TAG:"Error",_0:v}};case 2:return {TAG:"Wrapped",_0:undefined};default:return "Absent"}};
const unwrap=(v:Nested):number=>{if(v==="Absent")return 0;if(v._0===undefined)return 1;return v._0.TAG==="Ok"?v._0._0:-v._0._0};
export function options(n:number,seed:number):number{let total=0;for(let i=0;i<n;i++)total=mix(total,unwrap(wrapped(mix(seed,i))));return total}
export function collections(n:number,seed:number):number{return checksum(makeValues(n,seed).filter(x=>x%3===0).map(x=>mix(x,seed)).sort((a,b)=>a-b))}
function reconcile(prev:Row[],seed:number):Row[]{const next:Row[]=[];for(let i=0;i<prev.length;i++){const row=prev[i];if((row.id+seed)%5!==0){const value=mix(row.value,seed);next.push({...row,value,selected:value%2===0})}}return next}
export function ui(n:number,seed:number):number{const next=reconcile(makeRows(n,seed),seed);let total=0;for(let i=0;i<next.length;i++){const row=next[i];total=mix(total,row.id+row.value+(row.selected?1:0))}return mix(total,next.length)}
