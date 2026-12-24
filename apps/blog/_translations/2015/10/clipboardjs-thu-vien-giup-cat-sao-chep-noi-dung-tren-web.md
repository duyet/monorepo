---
title: Clipboard.js
description: "Clipboard.js is a very small library (2kb) that makes it easy to cut or copy content on a web page. Use it when you want the user to copy data into the clipboard without doing a manual copy or pressing Ctrl + C."
---

Clipboard.js is a very small library (2kb) that makes it easy to cut or copy content on a web page. Use it when you want the user to copy data into the clipboard without doing a manual copy or pressing Ctrl + C.

![](https://3.bp.blogspot.com/-nogpFtDX4JE/VjNskDinauI/AAAAAAAAFfk/ciSSYDvmaKs/s1600/5ab0a950-5fb4-11e5-9602-e73c0b661883.jpg)

The advantage of Clipboard.js is that it is extremely small (2kb) and it does not use Flash.

## Install

With npm:

```bash
npm install clipboard --save
```

With bower (DEPRECATED, no longer recommended):

```bash
bower install clipboard --save
```

**Note**: Bower is no longer developed. Use npm or yarn instead.

Or download the library directly as a [ZIP file here](https://github.com/zenorocha/clipboard.js/archive/refs/heads/main.zip) and use that.

## How to use it

Add the library to the page with a script tag.

```html
<!-- 1. Define some markup -->
<button id="btn" data-clipboard-text="1">Copy</button>

<!-- 2. Include library -->
<script src="../dist/clipboard.min.js"></script>

<!-- 3. Instantiate clipboard by passing a HTML element -->
<script>
  var btn = document.getElementById('btn')
  var clipboard = new Clipboard(btn)
</script>
```

### Copy text on the page from another element

![](https://4.bp.blogspot.com/-FCE1AssAJA8/VjNuQuomESI/AAAAAAAAFfs/4kIq61sAw98/s1600/7df57b9c-6050-11e5-9cd1-fbc51d2fd0a7.png)

```html
<!-- Target -->
<textarea id="bar">Mussum ipsum cacilds...</textarea>

<!-- Trigger -->
<button class="btn" data-clipboard-action="cut" data-clipboard-target="#bar">
  Cut to clipboard
</button>
```

### Copy text from an attribute

![](https://4.bp.blogspot.com/-MLe6ox0NNlw/VjNuj-y-ovI/AAAAAAAAFf0/kw3VM0U1taY/s1600/6e16cf8c-6050-11e5-9883-1c5681f9ec45.png)

```html
<!-- Trigger -->
<button
  class="btn"
  data-clipboard-text="Just because you can doesn't mean you should — clipboard.js"
>
  Copy to clipboard
</button>
```

More examples and the API are on the project site: [https://github.com/zenorocha/clipboard.js](https://github.com/zenorocha/clipboard.js)

## 2025 Update

This post was written in 2015, but Clipboard.js is still useful in 2025. A few notes:

- **Modern Clipboard API**: most modern browsers support the native `navigator.clipboard` API, which covers simple cases without a library
- **Clipboard.js is still useful**: people still use it in production because the error handling is decent, old browsers still work, and the API is simpler
- **Size**: Clipboard.js is about ~3kb gzipped now, still very small
- **Maintenance**: the library is still actively maintained
