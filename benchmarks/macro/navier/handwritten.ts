/*
 * Adapted from JetStream 3 Octane/navier-stokes.js, revision
 * 19027ebd82a40f3a39ab2b3c1ef5ad87118d4147.
 * Copyright 2013 the V8 project authors; 2009 Oliver Hunt.
 * MIT notice in upstream.js.
 */
const width: number = 128;
const stride: number = 130;
const size: number = stride * stride;
const dt: number = 0.1;
function make(): number[] {
  const a: number[] = [];
  for (let i = 0; i < size; i++) a.push(0);
  return a;
}
function boundary(b: number, a: number[]): void {
  for (let i = 1; i <= width; i++) {
    const high = a[i + width * stride], low = a[i + stride];
    a[i] = b === 2 ? -low : low;
    a[i + (width + 1) * stride] = b === 2 ? -high : high;
  }
  for (let j = 1; j <= width; j++) {
    const left = a[1 + j * stride], right = a[width + j * stride];
    a[j * stride] = b === 1 ? -left : left;
    a[width + 1 + j * stride] = b === 1 ? -right : right;
  }
  const edge = (width + 1) * stride;
  a[0] = 0.5 * (a[1] + a[stride]);
  a[edge] = 0.5 * (a[1 + edge] + a[width * stride]);
  a[width + 1] = 0.5 * (a[width] + a[width + 1 + stride]);
  a[width + 1 + edge] = 0.5 * (a[width + edge] + a[width + 1 + width * stride]);
}
function addFields(x: number[], s: number[]): void {
  for (let i = 0; i < size; i++) x[i] += dt * s[i];
}
function copyInterior(x: number[], x0: number[], b: number): void {
  for (let j = 1; j <= width; j++) {
    for (let i = 1; i <= width; i++) {
      const p = j * stride + i;
      x[p] = x0[p];
    }
  }
  boundary(b, x);
}
function copyPair(x: number[], x0: number[], y: number[], y0: number[]): void {
  for (let j = 1; j <= width; j++) {
    for (let i = 1; i <= width; i++) {
      const p = j * stride + i;
      x[p] = x0[p];
      y[p] = y0[p];
    }
  }
  boundary(1, x);
  boundary(2, y);
}
function pressure(p: number[], div: number[]): void {
  for (let k = 0; k < 20; k++) {
    for (let j = 1; j <= width; j++) {
      let last = p[j * stride];
      for (let i = 1; i <= width; i++) {
        const cur = j * stride + i;
        const v = (div[cur] + (last + p[cur + 1] + p[cur - stride] + p[cur + stride])) * 0.25;
        p[cur] = v;
        last = v;
      }
    }
    boundary(0, p);
  }
}
function clamp(x: number, limit: number): number { return x < 0.5 ? 0.5 : x > limit ? limit : x; }
function advect(b: number, d: number[], d0: number[], u: number[], v: number[]): void {
  const scale = dt * width, limit = width + 0.5;
  for (let j = 1; j <= width; j++) {
    for (let i = 1; i <= width; i++) {
      const p = j * stride + i;
      const x = clamp(i - scale * u[p], limit);
      const y = clamp(j - scale * v[p], limit);
      const i0 = x | 0, j0 = y | 0;
      const s1 = x - i0, s0 = 1 - s1, t1 = y - j0, t0 = 1 - t1;
      const row1 = j0 * stride, row2 = (j0 + 1) * stride;
      d[p] = s0 * (t0 * d0[i0 + row1] + t1 * d0[i0 + row2]) + s1 * (t0 * d0[i0 + 1 + row1] + t1 * d0[i0 + 1 + row2]);
    }
  }
  boundary(b, d);
}
function project(u: number[], v: number[], p: number[], div: number[]): void {
  const h = -0.5 / Math.sqrt(width * width);
  for (let j = 1; j <= width; j++) {
    for (let i = 1; i <= width; i++) {
      const cur = j * stride + i;
      div[cur] = h * (u[cur + 1] - u[cur - 1] + v[cur + stride] - v[cur - stride]);
      p[cur] = 0;
    }
  }
  boundary(0, div);
  boundary(0, p);
  pressure(p, div);
  const scale = 0.5 * width;
  for (let j = 1; j <= width; j++) {
    for (let i = 1; i <= width; i++) {
      const cur = j * stride + i;
      u[cur] -= scale * (p[cur + 1] - p[cur - 1]);
      v[cur] -= scale * (p[cur + stride] - p[cur - stride]);
    }
  }
  boundary(1, u);
  boundary(2, v);
}
function point(d: number[], u: number[], v: number[], x: number, y: number, velocity: number, density: number): void {
  const p = x + 1 + (y + 1) * stride;
  u[p] = velocity;
  v[p] = velocity;
  d[p] = density;
}
export function simulate(n: number, seed: number): number[] {
  const dens = make(), d0 = make(), u = make(), u0 = make(), v = make(), v0 = make();
  let countdown = seed % 6, interval = 5;
  for (let frame = 0; frame < n; frame++) {
    for (let i = 0; i < size; i++) {
      u0[i] = 0; v0[i] = 0; d0[i] = 0;
    }
    if (countdown === 0) {
      for (let i = 1; i <= 64; i++) {
        point(d0, u0, v0, i, i, 64, 5);
        point(d0, u0, v0, i, 64 - i, -64, 20);
        point(d0, u0, v0, 128 - i, 64 + i, -64, 30);
      }
      countdown = interval++;
    } else countdown--;
    addFields(u, u0);
    addFields(v, v0);
    copyPair(u0, u, v0, v);
    project(u0, v0, u, v);
    advect(1, u, u0, u0, v0);
    advect(2, v, v0, u0, v0);
    project(u, v, u0, v0);
    addFields(dens, d0);
    copyInterior(d0, dens, 0);
    advect(0, dens, d0, u, v);
  }
  return dens;
}
export function originalChecksum(dens: number[]): number {
  let total = 0;
  for (let i = 7000; i < 7100; i++) total += (dens[i] * 10) | 0;
  return total;
}
export function navier(n: number, seed: number): number {
  const dens = simulate(n, seed);
  let total = 0;
  for (let i = 0; i < size; i++) total = (total + ((dens[i] * 10000) | 0) * (i + 1)) & 0x1fffffff;
  return total;
}
