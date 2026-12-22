import assert from "node:assert/strict";
import * as js from "./js/Sample.mjs";
import * as ts from "./ts/Sample.mts";
for (const impl of [js, ts]) {
  assert.equal(impl.add(40, 2), 42);
  assert.equal(impl.add(2147483647, 1), -2147483648);
  assert.equal(impl.compute({x: 4, y: 1.25}), 2.5);
  assert.equal(impl.evaluate({TAG: "Literal", _0: 42}), 42);
  assert.equal(impl.evaluate({TAG: "Point", _0: {x: 42, y: 1.25}}), 42);
}
console.log("JS and TS sample results agree");
