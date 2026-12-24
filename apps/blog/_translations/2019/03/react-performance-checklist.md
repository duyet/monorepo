---
title: A React Performance Checklist
description: "Want to speed up React? Here is a checklist for making a React site faster."
---

Want to speed up React? Here is a checklist for making a React site faster.

![](https://3.bp.blogspot.com/-bFgY2B1OocY/XHtXsk5vO7I/AAAAAAAA6jw/58sdPt44VxEgItEdWIo6nhCaVnHsEbcmQCK4BGAYYCw/s640/zoomed.png)

![](https://3.bp.blogspot.com/-88w00Q65w1k/XHtYDuYn0CI/AAAAAAAA6j8/DmpotG_Kdhw7vQFdUmG61iic8hsErpG9wCK4BGAYYCw/s800/zoom-in-and-out-39ba82394205242af7c37ccb3a631f4d.gif)

1. **Tools that measure render performance of each React component:**
   - Chrome DevTools Performance panel
   - React DevTools profiler
     ![](https://2.bp.blogspot.com/-0U97Y5kWbSo/XHtYIHrQFFI/AAAAAAAA6kE/f4wpIccSVxYs2d0VXhN4fthLdJsePpOIgCK4BGAYYCw/s640/flame-chart-3046f500b9bfc052bde8b7b3b3cfc243-53c76.png)

2. **Cut component re-renders as far as you can:**
   - Override `shouldComponentUpdate` to control re-renders
   - Use `PureComponent` for class components
   - Use `React.memo` for functional components
   - Memoize Redux selectors (`reselect` is one example)
   - Virtualize very long lists (`react-window` is one example)

3. **Measure app-level performance with Lighthouse**
4. **Optimize at the application level**
   - If you are not using server-side rendering, split components with `React.lazy`
   - If you are using server-side rendering, split components with a library such as `loadable-components`
   - Use a service worker to cache files. `Workbox` helps a lot with resource caching.
   - If you use server-side rendering, use streams instead of strings (`renderToNodeStream` and `renderToStaticNodeStream`)
   - Cannot server-side render? Use `pre-render` as a fallback. Use `react-snap`.
   - Make sure the React page stays accessible. Use `React A11y` and `react-axe`.
     ![](https://3.bp.blogspot.com/--uiWbFavkUY/XHtXQ6MCMlI/AAAAAAAA6jk/85GdmBjk6TMbh6hTTD4uHcPADt_x0WxnQCK4BGAYYCw/s400/react-a11y.png)
   - Use a web app manifest if you want people to open the site from a device home screen.
     ![](https://1.bp.blogspot.com/-sRZFyclVMdk/XHtUZAojwwI/AAAAAAAA6jU/kO1B1tkD-Z86ONRfBVC318y4om4SG9_PgCLcBGAs/s400/webmanifest.png)
