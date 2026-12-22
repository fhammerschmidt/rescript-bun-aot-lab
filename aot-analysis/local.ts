type Row = { x: number; y: number }
const n = Number(process.argv[2] || 1000)
function sumLocal(rows: Row[]): number {
  let total = 0
  for (let i = 0; i < rows.length; i++) total += rows[i].x * 2 + rows[i].y
  return total
}
const rows: Row[] = []
for (let i=0; i<n; i++) rows.push({x:i, y:i%7})
console.log(sumLocal(rows))
