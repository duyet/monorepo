---
title: Gio.js - 3D Globe Data Visualization
description: "Gio.js is an open-source library for 3D globe visualization, built on Three.js. It is very easy to use and easy to customize."
---

**[Gio.js](https://github.com/syt123450/giojs)** is an open-source library for 3D globe visualization, built on **Three.js**.  
Gio.js is very easy to use and easy to customize.

![](https://1.bp.blogspot.com/-fyu1xILKsuE/XUf7uXmrSAI/AAAAAAABFMw/FPCRz3qQR8k7_8iIPSoRkm-zBslPkdFDwCLcBGAs/s1600/Screen%2BShot%2B2019-08-05%2Bat%2B4.49.34%2BPM.png)

## Install

Include the Three.js dependency and the Gio.js library:

```html
<script src="https://threejs.org/build/three.min.js"></script>
<script src="https://raw.githack.com/syt123450/giojs/master/build/gio.min.js"></script>
```

Create a `<div>` to render into:

```html
<!doctype html>
<html>
  <head>
    <!-- include three.min.js library-->
    <script src="three.min.js"></script>

    <!-- include gio.min.js library-->
    <script src="gio.min.js"></script>
  </head>
  <body>
    <!-- container to draw 3D Gio globe-->
    <div id="globalArea"></div>
  </body>
</html>
```

Initialize and render the data:

```html
<script>
  // get the container to hold the IO globe
  var container = document.getElementById('globalArea')

  // create controller for the IO globe, input the container as the parameter
  var controller = new GIO.Controller(container)

  // use addData() API to add the the data to the controller, know more about data format check out documentation about data: http://giojs.org/html/docs/dataIntro.html
  controller.addData(data)

  // call the init() API to show the IO globe in the browser
  controller.init()
</script>
```

See the example on [Codepen](https://codepen.io/syt123450/pen/VXNdgM).

## References

- Gio.js API docs: [http://giojs.org/html/docs/index.html](http://giojs.org/html/docs/index.html)
- [https://github.com/syt123450/giojs](https://github.com/syt123450/giojs)
