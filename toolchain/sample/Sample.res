external addInt: (int, int) => int = "%addint"
external addFloat: (float, float) => float = "%addfloat"

type point = {x: int, y: float}
type expression = Literal(int) | Point(point)
let add = (a: int, b: int): int => addInt(a, b)
let evaluate = (e: expression): int => switch e {
| Literal(n) => n
| Point(p) => p.x
}
let compute = (p: point): float => addFloat(p.y, p.y)
