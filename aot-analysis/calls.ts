const n = Number(process.argv[2] || 1000)
function multiply(x: number, y: number): number { return x * y }
function invoke(f: (x: number, y: number) => number, n: number): number {
  let sum = 0
  for (let i=0; i<n; i++) sum += f(i, 2)
  return sum
}
console.log(invoke(multiply,n))
