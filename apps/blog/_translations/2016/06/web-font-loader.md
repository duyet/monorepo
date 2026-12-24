---
title: Webfont.js, the Web Font Loader
description: "Web Font Loader (webfont.js)."
---

Web Font Loader (`webfont.js`) lets you use custom fonts on the web. It gives you more control over fonts from Javascript, instead of a `<link>` tag or CSS. You can tune the parameters, speed up loading, and it is easier to use.

Web Font Loader loads fonts from [Google Fonts](http://www.google.com/fonts/), [Typekit](http://www.typekit.com/), [Fonts.com](http://fonts.com/), and [Fontdeck](http://fontdeck.com/), as well as self-hosted web fonts.

[![](https://4.bp.blogspot.com/-H539bJlNjPU/V1L9FlbhUUI/AAAAAAAAW_E/W_wtHvUOpbgR0ke51a_6F0tkAHvq54drgCK4B/s400/web-font-performance.png)](https://blog.duyet.net/2016/06/web-font-loader.html)

`Webfont.js` is developed jointly by Google and Typekit.

## Install

To use it, load webfont.js and list the fonts you need. You can use Google Fonts like this:

```html
<script src="https://ajax.googleapis.com/ajax/libs/webfont/1.6.16/webfont.js"></script>
<script>
  WebFont.load({
    google: {
      families: ['Droid Sans', 'Droid Serif'],
    },
  })
</script>
```

[Web Font Loader](https://github.com/typekit/webfontloader) also supports asynchronous loading, so the page loads faster without waiting to see whether the font has arrived.

```html
<script>
  WebFontConfig = {
    typekit: { id: 'xxxxxx' },
    google: {
      families: [
        'Droid Sans',
        'Droid Serif:bold',
        'Open Sans Condensed:300,700',
      ],
    },
  }
  ;(function (d) {
    var wf = d.createElement('script'),
      s = d.scripts[0]
    wf.src = 'https://ajax.googleapis.com/ajax/libs/webfont/1.6.16/webfont.js'
    s.parentNode.insertBefore(wf, s)
  })(document)
</script>
```

This can be faster, but it can also cause a [Flash of Unstyled Text (FOUT)](http://help.typekit.com/customer/portal/articles/6852). The layout breaks because the fonts have not loaded yet. FOUT can be fixed in several ways. WebFont.js has a few event APIs that report font load state, so you can show a loading state if you want. More here: https://helpx.adobe.com/typekit/using/font-events.html

## References

- Web Font Loader | [Github](https://github.com/typekit/webfontloader)
- Web Font Loader | [Google Developers](https://developers.google.com/fonts/docs/webfont_loader)
- Font events | [Typekit Help](https://helpx.adobe.com/typekit/using/font-events.html)
- Image: keycdn.com
