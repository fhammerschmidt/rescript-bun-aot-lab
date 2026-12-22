(function () { "use strict";
function mix(x        , i        )         {
  return ((x * 33 | 0) + (i * 17 | 0) | 0) + 7 & 1023;
}

function numeric(n        , seed        )         {
  let x         = seed;
  let f         = 0;
  for (let i = 0; i < n; ++i) {
    x = mix(x, i);
    f = f + x * 0.125;
  }
  return f;
}
function hermesProbeRun() {
  var checks = [[1,0],[100,13],[1000,42],[20000,1023]];
  var seen = [];
  for (var i = 0; i < checks.length; i++) seen.push(numeric(checks[i][0], checks[i][1]));
  var seed = Date.now() & 1023;
  for (var w=0; w<3; w++) numeric(1000000,seed);
  var start=Date.now(), sum=0;
  for (var j=0; j<8; j++) sum+=numeric(1000000,(seed+j)&1023);
  print(JSON.stringify({seen:seen,seed:seed,sum:sum,ms:Date.now()-start}));
}
hermesProbeRun();

})();
