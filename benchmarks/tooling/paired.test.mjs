import {test} from "node:test";
import assert from "node:assert/strict";
import {productionRoots,rotate,replaceOnce,expectedRows,validateRows,testLike} from "./paired-utils.mjs";
test("scope filtering and real runtime fixtures remain distinct",()=>{
  const files=["./src/a.ts","./src/a.d.ts","./src/__tests__/a.ts","src/a.test.tsx","src/a.res.js","src/a.res","src/__fixtures__/index.ts","src/platform/index.web.ts"];
  assert.deepEqual(productionRoots(files,"original"),[files[0],files[1],files[4],files[5],files[7]]);
  assert.deepEqual(productionRoots(files,"port"),[files[0],files[1],files[5],files[7]]);
  assert(testLike("rescript-tests/FormatTimeTest.res"));
  assert.deepEqual(rotate(["original","port"],1),["port","original"]);
  assert.throws(()=>replaceOnce("aa","a","b"));
});
test("reject incomplete, duplicate, nonfinite or failed measurements",()=>{
  const raw=expectedRows().flatMap(k=>[0,1,2].map(sample=>({...k,sample,ms:sample+1,status:0})));
  assert.equal(validateRows({raw},3).length,14);
  assert.throws(()=>validateRows({raw:raw.slice(1)},3));
  assert.throws(()=>validateRows({raw:[{...raw[0],status:1},...raw.slice(1)]},3));
  assert.throws(()=>validateRows({raw:[{...raw[0],ms:Infinity},...raw.slice(1)]},3));
  assert.throws(()=>validateRows({raw:[raw[0],raw[0],...raw.slice(2)]},3));
});
