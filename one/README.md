# One prototype

Pinned One 3.19.1. A minimal ReScript component with typed state, spring values and a gesture was verified in a production web build and browser. The separate experimental TS probe uses typed host imports; it also passed strict checking and a web build. No native release build has been verified; Linux is not a suitable native AOT proxy.

```sh
bash scripts/setup.sh
bash scripts/verify.sh
bash scripts/experimental-compiler.sh /absolute/path/to/preview/bsc.exe
```
