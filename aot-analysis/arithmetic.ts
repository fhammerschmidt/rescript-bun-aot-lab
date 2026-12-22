const n = Number(process.argv[2] || 1000)
const x: number = JSON.parse(process.argv[3] || '1.25')
function compute(x: number, y: number): number { return x * 2 + y }
let sum = 0
for (let i=0; i<n; i++) sum += compute(x,i%7)
console.log(sum)
