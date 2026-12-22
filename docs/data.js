// Generated from repository raw summaries; see generate-data.mjs.
window.LAB_RUNS = [
  {
    "engine": "Bun",
    "short": "Bun · Run A",
    "title": "Bun 1.5.0 — runner A",
    "erasure": [
      "rescript-ts-aot",
      "rescript-ts-erased-aot"
    ],
    "note": "Exact ReScript experimental TypeScript backend. Same-body erased pipeline physically removes type annotations; internal erasure is a separate Bun control. Startup and RSS use process-level measurement. Compare only within this run.",
    "date": "2026-12-22T10:35:47.780Z",
    "hardware": {
      "cpu": "AMD EPYC 7763 64-Core Processor",
      "logical": 4,
      "os": "linux",
      "kernel": "7.0.0-1020-azure",
      "arch": "x64",
      "memoryBytes": 16760320000
    },
    "settings": {
      "runs": 15,
      "n": "20000",
      "repetitions": "8",
      "warmups": "3"
    },
    "version": "1.5.0+9749a871a",
    "url": "https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/exact-51034359004/raw/summary.json",
    "pipelines": {
      "handwritten-ts-aot": {
        "executableBytes": 71200528,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 256.59350599999925,
            "p95": 300.878808
          },
          "startupMs": {
            "median": 5.056547999999566,
            "p95": 6.192001000000118
          },
          "maxRSSKiB": {
            "median": 38592,
            "p95": 40280
          },
          "throughput": {
            "numeric": {
              "median": 605129989.4858667,
              "p95": 607944312.3009932
            },
            "records": {
              "median": 23105497.245463707,
              "p95": 28231411.468234546
            },
            "variants": {
              "median": 85693290.85802557,
              "p95": 111127780.27815287
            },
            "ast": {
              "median": 8694462.35564068,
              "p95": 9028170.996944247
            },
            "tail": {
              "median": 628027287.7856454,
              "p95": 630877511.1882274
            },
            "closures": {
              "median": 75934000.06549285,
              "p95": 96574618.98294841
            },
            "states": {
              "median": 73940570.266648,
              "p95": 74908576.42336835
            },
            "options": {
              "median": 109129798.98291028,
              "p95": 110106390.29962718
            },
            "collections": {
              "median": 23989009.43532722,
              "p95": 24658088.631342005
            },
            "ui": {
              "median": 55213862.26833035,
              "p95": 58189541.520965554
            }
          }
        },
        "correct": true
      },
      "rescript-js-aot": {
        "executableBytes": 71085840,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 255.26038900000094,
            "p95": 305.214239
          },
          "startupMs": {
            "median": 5.153473999999733,
            "p95": 5.785800999999992
          },
          "maxRSSKiB": {
            "median": 38684,
            "p95": 42000
          },
          "throughput": {
            "numeric": {
              "median": 581913404.0115654,
              "p95": 599904765.1185372
            },
            "records": {
              "median": 27478392.108755354,
              "p95": 29480936.520910457
            },
            "variants": {
              "median": 103150406.83165143,
              "p95": 147360587.6740236
            },
            "ast": {
              "median": 6111241.86622354,
              "p95": 6185403.607250066
            },
            "tail": {
              "median": 595588180.5525573,
              "p95": 595652481.451005
            },
            "closures": {
              "median": 74492785.60650383,
              "p95": 88027587.84603076
            },
            "states": {
              "median": 102473978.01420811,
              "p95": 104027286.35721153
            },
            "options": {
              "median": 129814600.41037667,
              "p95": 132449234.69176562
            },
            "collections": {
              "median": 23690507.21375945,
              "p95": 24445660.276520133
            },
            "ui": {
              "median": 59760115.42666277,
              "p95": 71991648.96871948
            }
          }
        },
        "correct": true
      },
      "rescript-ts-aot": {
        "executableBytes": 71102224,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 256.4040750000004,
            "p95": 266.83426599999996
          },
          "startupMs": {
            "median": 5.017182000000048,
            "p95": 5.707841000000371
          },
          "maxRSSKiB": {
            "median": 38568,
            "p95": 40596
          },
          "throughput": {
            "numeric": {
              "median": 597055026.0838416,
              "p95": 606051423.463281
            },
            "records": {
              "median": 28223373.892673563,
              "p95": 33853298.84528514
            },
            "variants": {
              "median": 110994104.82560743,
              "p95": 172117224.7388391
            },
            "ast": {
              "median": 8382166.877102715,
              "p95": 8730409.642824752
            },
            "tail": {
              "median": 595610351.7079201,
              "p95": 595674657.3940004
            },
            "closures": {
              "median": 74299725.09101729,
              "p95": 80946712.27339333
            },
            "states": {
              "median": 99868423.35223337,
              "p95": 101426821.81589514
            },
            "options": {
              "median": 130877418.57379596,
              "p95": 132638308.59628871
            },
            "collections": {
              "median": 23539485.27973001,
              "p95": 23955359.188152894
            },
            "ui": {
              "median": 55826274.21726332,
              "p95": 61572255.233930275
            }
          }
        },
        "correct": true
      },
      "rescript-js-jit": {
        "executableBytes": null,
        "summary": {
          "count": 15,
          "compileMs": null,
          "startupMs": {
            "median": 6.590021999999408,
            "p95": 7.542899000000034
          },
          "maxRSSKiB": {
            "median": 50084,
            "p95": 52556
          },
          "throughput": {
            "numeric": {
              "median": 251042217.45590696,
              "p95": 259434918.31853735
            },
            "records": {
              "median": 32037753.288475145,
              "p95": 38219862.145734735
            },
            "variants": {
              "median": 38995676.11068824,
              "p95": 50658705.65107363
            },
            "ast": {
              "median": 4373540.125973263,
              "p95": 5550298.959915603
            },
            "tail": {
              "median": 317692283.2544422,
              "p95": 523026229.7654118
            },
            "closures": {
              "median": 43438446.228497595,
              "p95": 47730803.04391251
            },
            "states": {
              "median": 38612237.56951405,
              "p95": 54838466.44228598
            },
            "options": {
              "median": 44499958.142226785,
              "p95": 66044363.65017302
            },
            "collections": {
              "median": 15176637.084871555,
              "p95": 16254861.600520723
            },
            "ui": {
              "median": 26206674.020914543,
              "p95": 35986182.20568768
            }
          }
        },
        "correct": true
      },
      "handwritten-ts-jit": {
        "executableBytes": null,
        "summary": {
          "count": 15,
          "compileMs": null,
          "startupMs": {
            "median": 7.283851000000141,
            "p95": 8.390966999999364
          },
          "maxRSSKiB": {
            "median": 51396,
            "p95": 54076
          },
          "throughput": {
            "numeric": {
              "median": 253525188.5197456,
              "p95": 259519499.64640465
            },
            "records": {
              "median": 27195690.842785966,
              "p95": 33786765.808299795
            },
            "variants": {
              "median": 43371435.139103055,
              "p95": 83235444.98189111
            },
            "ast": {
              "median": 4609688.060392215,
              "p95": 5215416.078886558
            },
            "tail": {
              "median": 405095083.4116208,
              "p95": 462284784.76310784
            },
            "closures": {
              "median": 39062700.27263323,
              "p95": 55974587.53725805
            },
            "states": {
              "median": 30194678.30117947,
              "p95": 34064811.28413908
            },
            "options": {
              "median": 47900018.29181938,
              "p95": 67943523.64455873
            },
            "collections": {
              "median": 15583220.533542179,
              "p95": 18832571.261566877
            },
            "ui": {
              "median": 25327744.977468595,
              "p95": 28788726.910316437
            }
          }
        },
        "correct": true
      },
      "rescript-ts-erased-aot": {
        "executableBytes": 71102224,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 254.44142399999873,
            "p95": 279.59075400000006
          },
          "startupMs": {
            "median": 5.254135999999562,
            "p95": 6.512143999998443
          },
          "maxRSSKiB": {
            "median": 38580,
            "p95": 40828
          },
          "throughput": {
            "numeric": {
              "median": 594457427.5597894,
              "p95": 607203713.0507057
            },
            "records": {
              "median": 29809119.16847462,
              "p95": 35701877.717944905
            },
            "variants": {
              "median": 100001625.0264067,
              "p95": 165704029.81844023
            },
            "ast": {
              "median": 7955395.2919075675,
              "p95": 8268279.6288762
            },
            "tail": {
              "median": 595585963.5278106,
              "p95": 595654698.9710122
            },
            "closures": {
              "median": 75252011.93308792,
              "p95": 88813791.89374325
            },
            "states": {
              "median": 97806625.29853958,
              "p95": 100777815.77941242
            },
            "options": {
              "median": 140771091.24870095,
              "p95": 143911940.2837399
            },
            "collections": {
              "median": 23516501.89682634,
              "p95": 23930880.438030817
            },
            "ui": {
              "median": 58056690.18083571,
              "p95": 61629032.51278147
            }
          }
        },
        "correct": true
      },
      "rescript-ts-internal-erased-aot": {
        "executableBytes": 71085840,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 257.67101600000024,
            "p95": 270.86182800000006
          },
          "startupMs": {
            "median": 5.550828999999794,
            "p95": 6.675065000000359
          },
          "maxRSSKiB": {
            "median": 38636,
            "p95": 38832
          },
          "throughput": {
            "numeric": {
              "median": 568492712.6340398,
              "p95": 606097339.2326808
            },
            "records": {
              "median": 27033438.3357134,
              "p95": 31115002.21499922
            },
            "variants": {
              "median": 97512754.36354344,
              "p95": 145278890.06928
            },
            "ast": {
              "median": 7831177.051362145,
              "p95": 7961601.989763568
            },
            "tail": {
              "median": 595630307.1590925,
              "p95": 595674657.3940004
            },
            "closures": {
              "median": 73874237.42164129,
              "p95": 79915010.38645394
            },
            "states": {
              "median": 82960056.28839833,
              "p95": 84292511.87470748
            },
            "options": {
              "median": 123920919.86498839,
              "p95": 126030297.6835629
            },
            "collections": {
              "median": 23457091.481923766,
              "p95": 24020576.025423408
            },
            "ui": {
              "median": 47123340.927063294,
              "p95": 49844904.464452505
            }
          }
        },
        "correct": true
      }
    }
  },
  {
    "engine": "Bun",
    "short": "Bun · Run B",
    "title": "Bun 1.5.0 — runner B",
    "erasure": [
      "rescript-ts-aot",
      "rescript-ts-erased-aot"
    ],
    "note": "Second exact-backend run, different CPU model. Same compiler pipeline, workload and protocol; absolute values are not a replication on identical hardware.",
    "date": "2026-12-22T10:53:28.773Z",
    "hardware": {
      "cpu": "AMD EPYC 9V45 96-Core Processor",
      "logical": 4,
      "os": "linux",
      "kernel": "7.0.0-1020-azure",
      "arch": "x64",
      "memoryBytes": 16760320000
    },
    "settings": {
      "runs": 15,
      "n": "20000",
      "repetitions": "8",
      "warmups": "3"
    },
    "version": "1.5.0+9749a871a",
    "url": "https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/exact-51038193736/raw/summary.json",
    "pipelines": {
      "handwritten-ts-aot": {
        "executableBytes": 71200528,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 189.34163999999873,
            "p95": 209.650804
          },
          "startupMs": {
            "median": 5.426346000000194,
            "p95": 6.993154000000004
          },
          "maxRSSKiB": {
            "median": 38640,
            "p95": 40108
          },
          "throughput": {
            "numeric": {
              "median": 772040551.4299653,
              "p95": 818179958.6819109
            },
            "records": {
              "median": 35075950.39383716,
              "p95": 40454373.40853126
            },
            "variants": {
              "median": 154552936.31259897,
              "p95": 159208891.02051917
            },
            "ast": {
              "median": 13638915.508452801,
              "p95": 13951694.52485804
            },
            "tail": {
              "median": 843855152.2631084,
              "p95": 870899966.2526313
            },
            "closures": {
              "median": 109679639.48302521,
              "p95": 112652653.14600168
            },
            "states": {
              "median": 123489568.21872462,
              "p95": 131491466.61472778
            },
            "options": {
              "median": 162308184.69454092,
              "p95": 165967011.98178083
            },
            "collections": {
              "median": 38688498.58641892,
              "p95": 40571273.96589527
            },
            "ui": {
              "median": 77854183.00793532,
              "p95": 88154561.39248952
            }
          }
        },
        "correct": true
      },
      "rescript-js-aot": {
        "executableBytes": 71085840,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 188.59923100000015,
            "p95": 198.41981000000004
          },
          "startupMs": {
            "median": 5.180949999999939,
            "p95": 6.1675019999984215
          },
          "maxRSSKiB": {
            "median": 38580,
            "p95": 40572
          },
          "throughput": {
            "numeric": {
              "median": 730256822.1961554,
              "p95": 842739535.5451727
            },
            "records": {
              "median": 41336128.344544895,
              "p95": 45559331.91795676
            },
            "variants": {
              "median": 206558490.2639946,
              "p95": 302709820.47415733
            },
            "ast": {
              "median": 9524091.278176503,
              "p95": 9856613.380993344
            },
            "tail": {
              "median": 833159758.3836759,
              "p95": 859055790.304488
            },
            "closures": {
              "median": 108445975.94261582,
              "p95": 119608193.46027291
            },
            "states": {
              "median": 164898304.1240035,
              "p95": 174216596.96188053
            },
            "options": {
              "median": 235499833.67824242,
              "p95": 262285622.48574612
            },
            "collections": {
              "median": 38545300.36425311,
              "p95": 39969463.33001586
            },
            "ui": {
              "median": 71278917.522719,
              "p95": 83825239.046006
            }
          }
        },
        "correct": true
      },
      "rescript-ts-aot": {
        "executableBytes": 71102224,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 185.5908470000013,
            "p95": 186.91070799999943
          },
          "startupMs": {
            "median": 5.109216999999717,
            "p95": 15.437165999999706
          },
          "maxRSSKiB": {
            "median": 38560,
            "p95": 39784
          },
          "throughput": {
            "numeric": {
              "median": 740617304.523319,
              "p95": 852224305.4371915
            },
            "records": {
              "median": 39813275.736794434,
              "p95": 46353876.502263956
            },
            "variants": {
              "median": 202677368.03169882,
              "p95": 292357055.67209226
            },
            "ast": {
              "median": 13398330.869436113,
              "p95": 13999472.569870934
            },
            "tail": {
              "median": 827977354.8193394,
              "p95": 855834652.7450987
            },
            "closures": {
              "median": 108495319.10507667,
              "p95": 115700734.2657847
            },
            "states": {
              "median": 153811989.836873,
              "p95": 163706980.8749325
            },
            "options": {
              "median": 252466678.3432507,
              "p95": 262821155.13183013
            },
            "collections": {
              "median": 38485129.105581574,
              "p95": 40349385.32755125
            },
            "ui": {
              "median": 75151065.38377543,
              "p95": 86565986.81708232
            }
          }
        },
        "correct": true
      },
      "rescript-js-jit": {
        "executableBytes": null,
        "summary": {
          "count": 15,
          "compileMs": null,
          "startupMs": {
            "median": 5.797516000000087,
            "p95": 7.519002
          },
          "maxRSSKiB": {
            "median": 50224,
            "p95": 53400
          },
          "throughput": {
            "numeric": {
              "median": 323987639.8715389,
              "p95": 341919063.483685
            },
            "records": {
              "median": 43109951.9324036,
              "p95": 50434922.40114362
            },
            "variants": {
              "median": 70775978.98661187,
              "p95": 105730877.90991193
            },
            "ast": {
              "median": 6699600.507009017,
              "p95": 8682339.41077195
            },
            "tail": {
              "median": 518309275.1444827,
              "p95": 588192044.7026004
            },
            "closures": {
              "median": 66755674.23230977,
              "p95": 75734625.87094824
            },
            "states": {
              "median": 63170246.1823457,
              "p95": 88406874.96063118
            },
            "options": {
              "median": 74443638.48866394,
              "p95": 101191658.26565073
            },
            "collections": {
              "median": 24286249.884260863,
              "p95": 28884276.23044304
            },
            "ui": {
              "median": 39063634.905408576,
              "p95": 45288368.02233622
            }
          }
        },
        "correct": true
      },
      "handwritten-ts-jit": {
        "executableBytes": null,
        "summary": {
          "count": 15,
          "compileMs": null,
          "startupMs": {
            "median": 7.170452999999725,
            "p95": 8.663483999999698
          },
          "maxRSSKiB": {
            "median": 50864,
            "p95": 55104
          },
          "throughput": {
            "numeric": {
              "median": 330652977.63339245,
              "p95": 342579408.83640784
            },
            "records": {
              "median": 27397199.287056383,
              "p95": 43915229.33493404
            },
            "variants": {
              "median": 91736596.7098668,
              "p95": 138381131.04087678
            },
            "ast": {
              "median": 6564523.501548016,
              "p95": 7803886.00356462
            },
            "tail": {
              "median": 577452639.8608328,
              "p95": 684336813.4711651
            },
            "closures": {
              "median": 49636659.65135219,
              "p95": 84307879.73059437
            },
            "states": {
              "median": 42057892.68928674,
              "p95": 58033168.857660584
            },
            "options": {
              "median": 83405879.07190119,
              "p95": 125520124.01388195
            },
            "collections": {
              "median": 24161880.978272285,
              "p95": 31231194.18522006
            },
            "ui": {
              "median": 34071601.04369831,
              "p95": 41535375.939283624
            }
          }
        },
        "correct": true
      },
      "rescript-ts-erased-aot": {
        "executableBytes": 71102224,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 186.43824099999983,
            "p95": 189.45242999999937
          },
          "startupMs": {
            "median": 5.256582999999864,
            "p95": 6.846971999999823
          },
          "maxRSSKiB": {
            "median": 38524,
            "p95": 39640
          },
          "throughput": {
            "numeric": {
              "median": 742717883.2540329,
              "p95": 830168316.6261954
            },
            "records": {
              "median": 38894681.225269966,
              "p95": 45676830.71310098
            },
            "variants": {
              "median": 266308038.50814208,
              "p95": 289113433.65569556
            },
            "ast": {
              "median": 13571379.859868715,
              "p95": 13972034.623400398
            },
            "tail": {
              "median": 830991840.6988705,
              "p95": 848468779.000397
            },
            "closures": {
              "median": 107574162.29982784,
              "p95": 118246638.83929083
            },
            "states": {
              "median": 150961767.98874563,
              "p95": 158944449.90816018
            },
            "options": {
              "median": 250975274.2296998,
              "p95": 257392803.94068465
            },
            "collections": {
              "median": 38432270.80915304,
              "p95": 39855196.10873792
            },
            "ui": {
              "median": 71468421.45464143,
              "p95": 84225642.6021723
            }
          }
        },
        "correct": true
      },
      "rescript-ts-internal-erased-aot": {
        "executableBytes": 71085840,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 188.21824699999888,
            "p95": 193.21092999999928
          },
          "startupMs": {
            "median": 5.366744999999355,
            "p95": 6.224231000000145
          },
          "maxRSSKiB": {
            "median": 38708,
            "p95": 40788
          },
          "throughput": {
            "numeric": {
              "median": 684483193.798582,
              "p95": 841454243.2959759
            },
            "records": {
              "median": 38831058.925403826,
              "p95": 45897666.56263195
            },
            "variants": {
              "median": 273615122.70783263,
              "p95": 291476675.4899089
            },
            "ast": {
              "median": 13452813.374248946,
              "p95": 13843242.23960818
            },
            "tail": {
              "median": 832682799.8959231,
              "p95": 849599626.1761577
            },
            "closures": {
              "median": 103784299.90030202,
              "p95": 127411156.59866342
            },
            "states": {
              "median": 126440033.4433884,
              "p95": 131763698.27760142
            },
            "options": {
              "median": 235360918.61366647,
              "p95": 250904432.06997773
            },
            "collections": {
              "median": 37628625.22406669,
              "p95": 39509870.18291339
            },
            "ui": {
              "median": 76702189.36811769,
              "p95": 90935596.5687726
            }
          }
        },
        "correct": true
      }
    }
  },
  {
    "engine": "Porffor",
    "short": "Porffor",
    "title": "Porffor alpha 28 — native",
    "erasure": [
      "rescript-ts",
      "rescript-ts-erased"
    ],
    "note": "Native AOT executables compiled through Porffor. One run only. Same-body numeric machine-code comparison shows different emitted static instructions (99 vs 220 lines), not dynamic executed instruction counts.",
    "date": "2026-12-22T10:58:10.533Z",
    "hardware": {
      "cpu": "AMD EPYC 9V45 96-Core Processor",
      "logical": 4,
      "os": "linux",
      "kernel": "7.0.0-1020-azure",
      "arch": "x64",
      "memoryBytes": 16760320000
    },
    "settings": {
      "runs": 15,
      "n": "20000",
      "warmups": "3",
      "reps": "8",
      "checks": [
        [
          "1",
          "0"
        ],
        [
          "100",
          "13"
        ],
        [
          "1000",
          "42"
        ],
        [
          "20000",
          "1023"
        ]
      ]
    },
    "version": "alpha 28 (728a70c 2026-12-16)",
    "url": "https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/porffor-51039915836/raw/summary.json",
    "pipelines": {
      "handwritten-ts": {
        "executableBytes": 1071208,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 626.0286479999995,
            "p95": 7203.790873
          },
          "startupMs": {
            "median": 2.560270000001765,
            "p95": 3.1761550000010175
          },
          "maxRSSKiB": {
            "median": 17788,
            "p95": 17892
          },
          "throughput": {
            "numeric": {
              "median": 133621621.98276114,
              "p95": 185303573.5794165
            },
            "records": {
              "median": 17839886.351004004,
              "p95": 19000673.811395034
            },
            "variants": {
              "median": 30683817.642236274,
              "p95": 30999509.432763226
            },
            "ast": {
              "median": 3544765.6041468093,
              "p95": 3766356.521330972
            },
            "tail": {
              "median": 196880914.11808395,
              "p95": 199311875.74897632
            },
            "closures": {
              "median": 23217862.197924744,
              "p95": 23383949.84142761
            },
            "states": {
              "median": 24581922.945504334,
              "p95": 24719495.52453535
            },
            "options": {
              "median": 37051411.61246826,
              "p95": 37394055.04638625
            },
            "collections": {
              "median": 11005011.338256847,
              "p95": 11042433.310604315
            },
            "ui": {
              "median": 8250219.249576553,
              "p95": 8335036.372275438
            }
          }
        },
        "correct": true
      },
      "rescript-js": {
        "executableBytes": 1091936,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 598.0015570000032,
            "p95": 7224.8363979999995
          },
          "startupMs": {
            "median": 2.5257429999983287,
            "p95": 2.771217000001343
          },
          "maxRSSKiB": {
            "median": 18872,
            "p95": 19068
          },
          "throughput": {
            "numeric": {
              "median": 94871315.95409416,
              "p95": 98320803.57592763
            },
            "records": {
              "median": 16919434.20143073,
              "p95": 18653236.33650438
            },
            "variants": {
              "median": 30940229.08532367,
              "p95": 32309218.607605953
            },
            "ast": {
              "median": 2936287.605700619,
              "p95": 3170465.716842695
            },
            "tail": {
              "median": 97836050.01623446,
              "p95": 98595020.95144208
            },
            "closures": {
              "median": 20755475.975601412,
              "p95": 22124364.927018665
            },
            "states": {
              "median": 21819959.15303643,
              "p95": 23316341.549429197
            },
            "options": {
              "median": 45410321.99324073,
              "p95": 48697182.95927319
            },
            "collections": {
              "median": 10039842.487421168,
              "p95": 10470655.98659756
            },
            "ui": {
              "median": 11982343.118738804,
              "p95": 12814580.942779949
            }
          }
        },
        "correct": true
      },
      "rescript-ts": {
        "executableBytes": 1091808,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 608.6381800000017,
            "p95": 7264.6209519999975
          },
          "startupMs": {
            "median": 2.5704699999987497,
            "p95": 2.8374259999982314
          },
          "maxRSSKiB": {
            "median": 19188,
            "p95": 19420
          },
          "throughput": {
            "numeric": {
              "median": 111552907.10361941,
              "p95": 117709895.1351972
            },
            "records": {
              "median": 18829424.129130308,
              "p95": 21422129.4882039
            },
            "variants": {
              "median": 40248018.35108397,
              "p95": 43064618.19044088
            },
            "ast": {
              "median": 3353513.098402973,
              "p95": 3621492.881220126
            },
            "tail": {
              "median": 119822542.81409253,
              "p95": 120123366.6975985
            },
            "closures": {
              "median": 22682137.207366783,
              "p95": 24125805.217597444
            },
            "states": {
              "median": 25088318.722001035,
              "p95": 27289983.535611834
            },
            "options": {
              "median": 52980834.18323426,
              "p95": 57094652.943015315
            },
            "collections": {
              "median": 10217687.186911706,
              "p95": 10702977.588433193
            },
            "ui": {
              "median": 14679645.185636025,
              "p95": 15136139.64299711
            }
          }
        },
        "correct": true
      },
      "rescript-ts-erased": {
        "executableBytes": 1091936,
        "summary": {
          "count": 15,
          "compileMs": {
            "median": 603.3177199999991,
            "p95": 7415.000356999997
          },
          "startupMs": {
            "median": 2.5669400000042515,
            "p95": 2.7537999999985914
          },
          "maxRSSKiB": {
            "median": 18924,
            "p95": 19044
          },
          "throughput": {
            "numeric": {
              "median": 96582722.19609794,
              "p95": 101109103.67411526
            },
            "records": {
              "median": 14190576.605699219,
              "p95": 17071359.241895076
            },
            "variants": {
              "median": 30680340.38303638,
              "p95": 30881228.67144515
            },
            "ast": {
              "median": 2861086.3026119126,
              "p95": 3019218.039888173
            },
            "tail": {
              "median": 97936778.13708326,
              "p95": 98500817.55678561
            },
            "closures": {
              "median": 20683884.190415293,
              "p95": 20875148.865905326
            },
            "states": {
              "median": 21628387.79969681,
              "p95": 21839971.16031806
            },
            "options": {
              "median": 44873963.060875535,
              "p95": 45342400.30198039
            },
            "collections": {
              "median": 9947491.544165907,
              "p95": 10040883.3391811
            },
            "ui": {
              "median": 11529596.221290132,
              "p95": 11876875.989677813
            }
          }
        },
        "correct": true
      }
    }
  },
  {
    "engine": "Static Hermes",
    "short": "Static Hermes",
    "title": "Static Hermes — native",
    "erasure": null,
    "note": "All four native pipelines passed. TypeScript is stripped by Hermes's transform. Ready sentinel is distinct from full process duration; Date.now has coarse resolution and per-process seeds vary. ELF size excludes libhermesvm and libshermes_console.",
    "date": "2026-12-22T11:08:11.819Z",
    "hardware": {
      "cpu": "AMD EPYC 7763 64-Core Processor",
      "logical": 4,
      "os": "linux",
      "kernel": "7.0.0-1020-azure",
      "arch": "x64",
      "memoryBytes": 16760320000
    },
    "settings": {
      "runs": 15,
      "n": 20000,
      "warmups": 3,
      "repetitions": 8
    },
    "version": "Source d741d1a662e0",
    "url": "https://github.com/fhammerschmidt/rescript-bun-aot-lab/blob/main/results/static-hermes-51039915836/raw/summary.json",
    "pipelines": {
      "rescript-js-aot": {
        "executableBytes": 70280,
        "summary": {
          "count": 15,
          "compileMs": {
            "count": 5,
            "median": 651.170739000001,
            "p95": 681.8864570000001
          },
          "readyMs": {
            "count": 15,
            "median": 6.938764999998966,
            "p95": 7.274887999999919
          },
          "processWallMs": {
            "count": 15,
            "median": 598.7110019999964,
            "p95": 603.6943010000014
          },
          "maxRSSKiB": {
            "count": 15,
            "median": 36644,
            "p95": 36732
          },
          "throughput": {
            "numeric": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "records": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8888888.888888888
            },
            "variants": {
              "count": 15,
              "median": 12307692.307692308,
              "p95": 12307692.307692308
            },
            "ast": {
              "count": 15,
              "median": 796019.9004975124,
              "p95": 804020.1005025125
            },
            "tail": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "closures": {
              "count": 15,
              "median": 8888888.888888888,
              "p95": 9411764.705882354
            },
            "states": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8421052.631578946
            },
            "options": {
              "count": 15,
              "median": 13333333.333333334,
              "p95": 13333333.333333334
            },
            "collections": {
              "count": 15,
              "median": 4210526.315789473,
              "p95": 4324324.324324325
            },
            "ui": {
              "count": 15,
              "median": 5333333.333333333,
              "p95": 5517241.379310345
            }
          }
        },
        "correct": true
      },
      "handwritten-ts-erased-js-aot": {
        "executableBytes": 74456,
        "summary": {
          "count": 15,
          "compileMs": {
            "count": 5,
            "median": 686.5295789999946,
            "p95": 709.2331239999985
          },
          "readyMs": {
            "count": 15,
            "median": 7.022023999998055,
            "p95": 9.435583000000406
          },
          "processWallMs": {
            "count": 15,
            "median": 502.67982800000027,
            "p95": 507.7406920000003
          },
          "maxRSSKiB": {
            "count": 15,
            "median": 36648,
            "p95": 36744
          },
          "throughput": {
            "numeric": {
              "count": 15,
              "median": 80000000,
              "p95": 80000000
            },
            "records": {
              "count": 15,
              "median": 9411764.705882354,
              "p95": 10000000
            },
            "variants": {
              "count": 15,
              "median": 17777777.777777776,
              "p95": 17777777.777777776
            },
            "ast": {
              "count": 15,
              "median": 981595.0920245398,
              "p95": 987654.3209876543
            },
            "tail": {
              "count": 15,
              "median": 80000000,
              "p95": 80000000
            },
            "closures": {
              "count": 15,
              "median": 12307692.307692308,
              "p95": 13333333.333333334
            },
            "states": {
              "count": 15,
              "median": 11428571.42857143,
              "p95": 12307692.307692308
            },
            "options": {
              "count": 15,
              "median": 22857142.85714286,
              "p95": 26666666.666666668
            },
            "collections": {
              "count": 15,
              "median": 4848484.848484849,
              "p95": 5000000
            },
            "ui": {
              "count": 15,
              "median": 4102564.1025641025,
              "p95": 4210526.315789473
            }
          }
        },
        "correct": true
      },
      "rescript-ts-erased-js-aot": {
        "executableBytes": 70280,
        "summary": {
          "count": 15,
          "compileMs": {
            "count": 5,
            "median": 652.0916380000053,
            "p95": 655.0487259999998
          },
          "readyMs": {
            "count": 15,
            "median": 6.977280999999493,
            "p95": 7.368719999998575
          },
          "processWallMs": {
            "count": 15,
            "median": 599.1460339999976,
            "p95": 609.7206110000006
          },
          "maxRSSKiB": {
            "count": 15,
            "median": 36644,
            "p95": 36740
          },
          "throughput": {
            "numeric": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "records": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8888888.888888888
            },
            "variants": {
              "count": 15,
              "median": 12307692.307692308,
              "p95": 12307692.307692308
            },
            "ast": {
              "count": 15,
              "median": 796019.9004975124,
              "p95": 804020.1005025125
            },
            "tail": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "closures": {
              "count": 15,
              "median": 8888888.888888888,
              "p95": 8888888.888888888
            },
            "states": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8421052.631578946
            },
            "options": {
              "count": 15,
              "median": 13333333.333333334,
              "p95": 13333333.333333334
            },
            "collections": {
              "count": 15,
              "median": 4210526.315789473,
              "p95": 4324324.324324325
            },
            "ui": {
              "count": 15,
              "median": 5333333.333333333,
              "p95": 5333333.333333333
            }
          }
        },
        "correct": true
      },
      "rescript-ts-hermes-transform-aot": {
        "executableBytes": 70280,
        "summary": {
          "count": 15,
          "compileMs": {
            "count": 5,
            "median": 653.346805000001,
            "p95": 665.6764190000031
          },
          "readyMs": {
            "count": 15,
            "median": 7.04915500000061,
            "p95": 9.67656199999874
          },
          "processWallMs": {
            "count": 15,
            "median": 598.0116750000016,
            "p95": 617.1526999999987
          },
          "maxRSSKiB": {
            "count": 15,
            "median": 36652,
            "p95": 36740
          },
          "throughput": {
            "numeric": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "records": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8888888.888888888
            },
            "variants": {
              "count": 15,
              "median": 12307692.307692308,
              "p95": 12307692.307692308
            },
            "ast": {
              "count": 15,
              "median": 796019.9004975124,
              "p95": 804020.1005025125
            },
            "tail": {
              "count": 15,
              "median": 53333333.333333336,
              "p95": 53333333.333333336
            },
            "closures": {
              "count": 15,
              "median": 8888888.888888888,
              "p95": 9411764.705882354
            },
            "states": {
              "count": 15,
              "median": 8421052.631578946,
              "p95": 8421052.631578946
            },
            "options": {
              "count": 15,
              "median": 13333333.333333334,
              "p95": 13333333.333333334
            },
            "collections": {
              "count": 15,
              "median": 4324324.324324325,
              "p95": 4324324.324324325
            },
            "ui": {
              "count": 15,
              "median": 5333333.333333333,
              "p95": 5517241.379310345
            }
          }
        },
        "correct": true
      }
    }
  }
];
