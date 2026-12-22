type Row = { x: number; y: number }
const n = Number(process.argv[2] || 1000)
function sumLocal(rows: Row[]): number {
  let total = 0
  for (let i = 0; i < rows.length; i++) total += rows[i].x * 2 + rows[i].y
  return total
}
function compute(x: number, y: number): number { return x * 2 + y }
const rows: Row[] = []
for (let i=0; i<n; i++) rows.push({x:i, y:i%7})
function fromJSON(row: Row): number { return compute(row.x, row.y) }
const external: Row = JSON.parse(process.argv[3] || '{"x":7,"y":3}')
console.log(sumLocal(rows), fromJSON(external))
