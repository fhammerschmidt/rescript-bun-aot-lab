external \"+": (int, int) => int = "%addint"
external \"-": (int, int) => int = "%subint"
external \"*": (int, int) => int = "%mulint"
external mod: (int, int) => int = "%modint"
external bitand: (int, int) => int = "%andint"
external set: (array<int>, int, int) => unit = "%array_unsafe_set"
@send external push: (array<int>, int) => int = "push"
external ignore: 'a => unit = "%ignore"
let create = (count: int): array<int> => {
  let points = []
  for _i in 0 to count * 2 - 1 {
    push(points, 0)->ignore
  }
  points
}
let update = (points: array<int>, count: int, frame: int, seed: int): unit => {
  for i in 0 to count - 1 {
    let a = bitand(i * 277 + seed * 19, 65535)
    let b = bitand(i * 541 + seed * 31, 65535)
    let x = 6 + mod(a + frame * (1 + mod(i, 7)), 948)
    let y = 30 + mod(b + frame * (1 + mod(i, 5)), 492)
    set(points, i * 2, x)
    set(points, i * 2 + 1, y)
  }
}
