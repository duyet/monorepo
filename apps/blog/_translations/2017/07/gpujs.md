---
title: "gpu.js: Speed Up Javascript with the GPU"
description: "I was browsing GitHub and ran into the gpu.js library. gpu.js automatically compiles Javascript into another shader language and runs it on the GPU through the WebGL API. If the browser machine has no GPU, the JS still runs as usual."
---

I was browsing GitHub and ran into the [gpu.js](http://gpu.rocks/) library. gpu.js automatically compiles Javascript into another shader language and runs it on the GPU through the WebGL API. If the browser machine has no GPU, the JS still runs as usual.

![](https://1.bp.blogspot.com/-X7Kr5VOlHrs/WXiyj88TKTI/AAAAAAAAmTo/zXoRm7bqaOM-DSDvG1EEBlHaN52T5Tp_gCK4BGAYYCw/s640/687474703a2f2f6770752e726f636b732f696d672f6f67696d6167652e706e67.png)
A 512x512 matrix multiply on gpu.js

```js
const gpu = new GPU()

// Create the GPU accelerated function from a kernel
// function that computes a single element in the
// 512 x 512 matrix (2D array). The kernel function
// is run in a parallel manner in the GPU resulting
// in very fast computations! (...sometimes)
const matMult = gpu
  .createKernel(function (a, b) {
    var sum = 0
    for (var i = 0; i < 512; i++) {
      sum += a[this.thread.y][i] * b[i][this.thread.x]
    }
    return sum
  })
  .setDimensions([512, 512])

// Perform matrix multiplication on 2 matrices of size 512 x 512
const c = matMult(a, b)
```

When I run the benchmark on the [homepage](http://gpu.rocks/), this calculation is usually 1-15x faster, depending on the machine.

[![](https://3.bp.blogspot.com/-LYVs-Hn-dbA/WXixNemXumI/AAAAAAAAmTY/4jNUMj9nKKYR-Czzls_MGFcGcpZq5n4bACLcBGAs/s1600/Screenshot%2Bfrom%2B2017-07-26%2B22-11-18.png)](https://3.bp.blogspot.com/-LYVs-Hn-dbA/WXixNemXumI/AAAAAAAAmTY/4jNUMj9nKKYR-Czzls_MGFcGcpZq5n4bACLcBGAs/s1600/Screenshot%2Bfrom%2B2017-07-26%2B22-11-18.png)

## References

- https://github.com/gpujs/gpu.js
- http://gpu.rocks
