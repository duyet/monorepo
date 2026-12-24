---
title: "Propel: Machine Learning for Javascript"
description: "Propel gives you a GPU-backed layer like Numpy in Python. It can be a strong base for machine learning algorithms in Javascript, with fast math on matrices, lists, plots, and more."
---

[Propel](http://propelml.org/) gives you a GPU-backed layer like Numpy in Python. It can be a strong base for machine learning algorithms in Javascript, with fast math on matrices, lists, plots, and more.

The nice part of Javascript is that Propel can run anywhere, from the browser to natively on Node.
In both places the library can use the GPU. In the browser it uses WebGL through [deeplearn.js](https://deeplearnjs.org/). On Node it uses TensorFlow's [C API](https://www.tensorflow.org/install/install_c).

[![](https://4.bp.blogspot.com/-rCCLsL2bgWA/WpgsDSlK8nI/AAAAAAAAqrM/4Ijx-Bt0yvYMe29D7W48z97lGge2IZDHgCLcBGAs/s1600/Propel.png)](https://4.bp.blogspot.com/-rCCLsL2bgWA/WpgsDSlK8nI/AAAAAAAAqrM/4Ijx-Bt0yvYMe29D7W48z97lGge2IZDHgCLcBGAs/s1600/Propel.png)

Homepage: [http://propelml.org](http://propelml.org/)

Install on Node:

```
npm install propel
```

```js
import { grad } from 'propel'
```

Use it in the browser:

```html
<script src="https://unpkg.com/propel@3.1.0"></script>
```

- References: [http://propelml.org/references.html](http://propelml.org/references.html)
- Propel Notebook: [http://propelml.org/notebook](http://propelml.org/notebook)
