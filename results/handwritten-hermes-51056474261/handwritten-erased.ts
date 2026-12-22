const mask = 1023;
const mix=(x       ,i       )       =>(x*33+i*17+7)&mask;
export function numeric(n       ,seed       )        {let x=seed,f=0;for(let i=0;i<n;i++){x=mix(x,i);f+=x*.125}return f}
                                                   
function makeRows(n       ,seed       )      {const rows      =[];for(let i=0;i<n;i++){const value=mix(seed,i);rows.push({id:i,value,selected:value%2===0})}return rows}
export function records(n       ,seed       )       {let total=0;const rows=makeRows(n,seed);for(let i=0;i<rows.length;i++){const row=rows[i];total=mix(total,row.selected?row.value+row.id:row.value-row.id)}return total}
                                                                
const actionFor=(v       )       =>v%3===0?{TAG:"Add",_0:v}:v%3===1?{TAG:"Sub",_0:v}:"Reset";
function step(a       ,v       )       {if(a==="Reset")return 0;switch(a.TAG){case "Add":return (v+a._0)&mask;case "Sub":return (v-a._0)&mask}}
export function variants(n       ,seed       )       {let x=seed,acc=0;for(let i=0;i<n;i++){x=mix(x,i);acc=mix(acc,step(actionFor(x),acc))}return acc}
                                                                             
function makeAst(depth       ,seed       )    {if(depth<=0)return {TAG:"Lit",_0:seed};if(seed%2===0)return {TAG:"Plus",_0:makeAst(depth-1,mix(seed,depth)),_1:makeAst(depth-1,mix(seed,depth+1))};return {TAG:"Neg",_0:makeAst(depth-1,mix(seed,depth))}}
function evaluate(a    )       {switch(a.TAG){case "Lit":return a._0;case "Plus":return evaluate(a._0)+evaluate(a._1);case "Neg":return -evaluate(a._0)}}
export function ast(n       ,seed       )       {let total=0;for(let i=0;i<n;i++)total=mix(total,evaluate(makeAst(4,mix(seed,i))));return total}
export function tail(n       ,seed       )       {let acc=seed;for(let i=0;i<n;i++)acc=mix(acc,i);return acc}
function makeValues(n       ,seed       )         {const out         =[];for(let i=0;i<n;i++)out.push(mix(seed,i));return out}
function checksum(values         )       {let total=0;for(let i=0;i<values.length;i++)total=mix(total,values[i]);return total}
export function closures(n       ,seed       )       {const fn=(x       )=>mix(x,seed);return checksum(makeValues(n,seed).map(fn))}
                                                     
function applyState(s      ,action       )      {const count=step(action,s.count);return {count,last:s.count,active:count%2===0}}
export function states(n       ,seed       )       {let s      ={count:seed,last:0,active:false},result=0;for(let i=0;i<n;i++){s=applyState(s,actionFor(mix(seed,i)));result=mix(result,s.count+s.last+(s.active?1:0))}return result}
                                                    
                                                    
const wrapped=(v       )       =>{switch(v%4){case 0:return {TAG:"Wrapped",_0:{TAG:"Ok",_0:v}};case 1:return {TAG:"Wrapped",_0:{TAG:"Error",_0:v}};case 2:return {TAG:"Wrapped",_0:undefined};default:return "Absent"}};
const unwrap=(v       )       =>{if(v==="Absent")return 0;if(v._0===undefined)return 1;return v._0.TAG==="Ok"?v._0._0:-v._0._0};
export function options(n       ,seed       )       {let total=0;for(let i=0;i<n;i++)total=mix(total,unwrap(wrapped(mix(seed,i))));return total}
export function collections(n       ,seed       )       {return checksum(makeValues(n,seed).filter(x=>x%3===0).map(x=>mix(x,seed)).sort((a,b)=>a-b))}
function reconcile(prev      ,seed       )      {const next      =[];for(let i=0;i<prev.length;i++){const row=prev[i];if((row.id+seed)%5!==0){const value=mix(row.value,seed);next.push({...row,value,selected:value%2===0})}}return next}
export function ui(n       ,seed       )       {const next=reconcile(makeRows(n,seed),seed);let total=0;for(let i=0;i<next.length;i++){const row=next[i];total=mix(total,row.id+row.value+(row.selected?1:0))}return mix(total,next.length)}
