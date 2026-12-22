/*
 * Adapted from JetStream 3 Octane/navier-stokes.js, revision
 * 19027ebd82a40f3a39ab2b3c1ef5ad87118d4147.
 * Copyright 2013 the V8 project authors; 2009 Oliver Hunt.
 * MIT notice in upstream.js.
 */
let width = 128
let stride = 130
let size = stride * stride
let dt = 0.1
@inline
let get = (a: array<float>, i) => Array.getUnsafe(a, i)
@inline
let put = (a: array<float>, i, x) => Array.setUnsafe(a, i, x)
let make = () => {
  let a = []
  for _ in 1 to size {
    Array.push(a, 0.)
  }
  a
}
let boundary = (b, a) => {
  for i in 1 to width {
    let high = get(a, i + width * stride)
    let low = get(a, i + stride)
    put(a, i, if b == 2 {-.low} else {low})
    put(a, i + (width + 1) * stride, if b == 2 {-.high} else {high})
  }
  for j in 1 to width {
    let left = get(a, 1 + j * stride)
    let right = get(a, width + j * stride)
    put(a, j * stride, if b == 1 {-.left} else {left})
    put(a, width + 1 + j * stride, if b == 1 {-.right} else {right})
  }
  let edge = (width + 1) * stride
  put(a, 0, 0.5 *. (get(a, 1) +. get(a, stride)))
  put(a, edge, 0.5 *. (get(a, 1 + edge) +. get(a, width * stride)))
  put(a, width + 1, 0.5 *. (get(a, width) +. get(a, width + 1 + stride)))
  put(a, width + 1 + edge, 0.5 *. (get(a, width + edge) +. get(a, width + 1 + width * stride)))
}
let addFields = (x, s) => {
  for i in 0 to size - 1 {
    put(x, i, get(x, i) +. dt *. get(s, i))
  }
}
// Upstream diffusion coefficient is always zero. Its zero-coefficient
// branch copies the interior, then applies the boundary conditions.
let copyInterior = (x, x0, b) => {
  for j in 1 to width {
    for i in 1 to width {
      let p = j * stride + i
      put(x, p, get(x0, p))
    }
  }
  boundary(b, x)
}
let copyPair = (x, x0, y, y0) => {
  for j in 1 to width {
    for i in 1 to width {
      let p = j * stride + i
      put(x, p, get(x0, p))
      put(y, p, get(y0, p))
    }
  }
  boundary(1, x)
  boundary(2, y)
}
let pressure = (p, div) => {
  for _ in 1 to 20 {
    for j in 1 to width {
      let last = ref(get(p, j * stride))
      for i in 1 to width {
        let cur = j * stride + i
        let v = (get(div, cur) +. (last.contents +. get(p, cur + 1) +. get(p, cur - stride) +. get(p, cur + stride))) *. 0.25
        put(p, cur, v)
        last := v
      }
    }
    boundary(0, p)
  }
}
let clamp = (x, limit) => if x < 0.5 {0.5} else if x > limit {limit} else {x}
let advect = (b, d, d0, u, v) => {
  let scale = dt *. Int.toFloat(width)
  let limit = Int.toFloat(width) +. 0.5
  for j in 1 to width {
    for i in 1 to width {
      let p = j * stride + i
      let x = clamp(Int.toFloat(i) -. scale *. get(u, p), limit)
      let y = clamp(Int.toFloat(j) -. scale *. get(v, p), limit)
      let i0 = Int.fromFloat(x)
      let j0 = Int.fromFloat(y)
      let s1 = x -. Int.toFloat(i0)
      let s0 = 1. -. s1
      let t1 = y -. Int.toFloat(j0)
      let t0 = 1. -. t1
      let row1 = j0 * stride
      let row2 = (j0 + 1) * stride
      put(d, p, s0 *. (t0 *. get(d0, i0 + row1) +. t1 *. get(d0, i0 + row2)) +. s1 *. (t0 *. get(d0, i0 + 1 + row1) +. t1 *. get(d0, i0 + 1 + row2)))
    }
  }
  boundary(b, d)
}
let project = (u, v, p, div) => {
  let h = -0.5 /. Math.sqrt(Int.toFloat(width * width))
  for j in 1 to width {
    for i in 1 to width {
      let cur = j * stride + i
      put(div, cur, h *. (get(u, cur + 1) -. get(u, cur - 1) +. get(v, cur + stride) -. get(v, cur - stride)))
      put(p, cur, 0.)
    }
  }
  boundary(0, div)
  boundary(0, p)
  pressure(p, div)
  let scale = 0.5 *. Int.toFloat(width)
  for j in 1 to width {
    for i in 1 to width {
      let cur = j * stride + i
      put(u, cur, get(u, cur) -. scale *. (get(p, cur + 1) -. get(p, cur - 1)))
      put(v, cur, get(v, cur) -. scale *. (get(p, cur + stride) -. get(p, cur - stride)))
    }
  }
  boundary(1, u)
  boundary(2, v)
}
let point = (d, u, v, x, y, velocity, density) => {
  let p = x + 1 + (y + 1) * stride
  put(u, p, velocity)
  put(v, p, velocity)
  put(d, p, density)
}
let simulate = (n: int, seed: int) => {
  let dens = make()
  let d0 = make()
  let u = make()
  let u0 = make()
  let v = make()
  let v0 = make()
  let countdown = ref(Int.mod(seed, 6))
  let interval = ref(5)
  for _ in 1 to n {
    for i in 0 to size - 1 {
      put(u0, i, 0.)
      put(v0, i, 0.)
      put(d0, i, 0.)
    }
    if countdown.contents == 0 {
      for i in 1 to 64 {
        point(d0, u0, v0, i, i, 64., 5.)
        point(d0, u0, v0, i, 64 - i, -64., 20.)
        point(d0, u0, v0, 128 - i, 64 + i, -64., 30.)
      }
      countdown := interval.contents
      interval := interval.contents + 1
    } else {
      countdown := countdown.contents - 1
    }
    addFields(u, u0)
    addFields(v, v0)
    copyPair(u0, u, v0, v)
    project(u0, v0, u, v)
    advect(1, u, u0, u0, v0)
    advect(2, v, v0, u0, v0)
    project(u, v, u0, v0)
    addFields(dens, d0)
    copyInterior(d0, dens, 0)
    advect(0, dens, d0, u, v)
  }
  dens
}
let originalChecksum = (dens: array<float>) => {
  let total = ref(0)
  for i in 7000 to 7099 {
    total := total.contents + Int.fromFloat(get(dens, i) *. 10.)
  }
  total.contents
}
let navier = (n, seed) => {
  let dens = simulate(n, seed)
  let total = ref(0)
  for i in 0 to size - 1 {
    total := Int.bitwiseAnd(total.contents + Int.fromFloat(get(dens, i) *. 10000.) * (i + 1), 0x1fffffff)
  }
  total.contents
}
