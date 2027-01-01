// Fixed logical program distributed over different physical module counts.
export function packedWorkload(n, logicalN, lane, parents, name) {
  const groupOf = i => 1 + Math.floor((i - 1) * (n - 1) / (logicalN - 1));
  const id = i => String(i).padStart(4, '0');
  const groups = Array.from({length: n - 1}, () => []);
  for (let i = 1; i < logicalN; i++) groups[groupOf(i) - 1].push(i);
  const imports = new Map();
  const sources = new Map();
  for (const [index, units] of groups.entries()) {
    const group = index + 1;
    const external = [...new Set(units.flatMap(i => parents(i).map(groupOf)).filter(p => p !== group))].sort((a,b)=>a-b);
    const imported = ['Shared', ...external.map(name)].sort();
    imports.set(name(group), imported);
    const prefix = lane === 'rs' ? '' : imported.map(dep => `import * as ${dep} from "./${dep}.ts";\n`).join('');
    const body = units.map(i => {
      const suffix = id(i);
      const calls = parents(i).map(p => ` + ${groupOf(p) === group ? '' : name(groupOf(p)) + '.'}score${id(p)}(input.id)`).join('');
      return lane === 'rs' ?
`type snapshot${suffix} = {item: Shared.item, total: int}
let score${suffix} = (value: int): int => value + ${i}
let evaluate${suffix} = (input: Shared.item): snapshot${suffix} => {
  let decision = if input.weight > ${i} {Shared.Add(${i})} else {Shared.Keep}
  let item = Shared.apply(input, decision)
  let total = score${suffix}(item.weight)${calls} + 1
  {item, total}
}
` :
`export type Snapshot${suffix} = {item: Shared.Item; total: number};
export const score${suffix} = (value: number): number => value + ${i};
export const evaluate${suffix} = (input: Shared.Item): Snapshot${suffix} => {
  const decision: Shared.Decision = input.weight > ${i} ? {tag: "Add", value: ${i}} : {tag: "Keep"};
  const item = Shared.apply(input, decision);
  const total = score${suffix}(item.weight)${calls} + 1;
  return {item, total};
};
`;
    }).join('\n');
    sources.set(name(group), prefix + body);
  }
  const logicalEdges = logicalN-1+Array.from({length:logicalN-1},(_,x)=>parents(x+1).length).reduce((a,b)=>a+b,0);
  const groupSizes = groups.map(x => x.length);
  const verify = `const rows=[];
for(let i=1;i<${logicalN};i++){
  const group=1+Math.floor((i-1)*${n-1}/${logicalN-1});
  const m=await import('./${lane==='ts-emit'?'dist':'src'}/M'+String(group).padStart(4,'0')+'${lane==='rs'?'.res.mjs':lane==='ts-emit'?'.js':'.ts'}');
  for(const weight of [0,${logicalN}+7]){
    const input={id:i%13,label:'value-'+i,weight};
    const row=m['evaluate'+String(i).padStart(4,'0')](input);
    rows.push([row.item.id,row.item.label,row.item.weight,row.total]);
  }
}
console.log(JSON.stringify(rows));
`;
  return {sources,imports,verify,logicalEdges,groupSizes};
}
