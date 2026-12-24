---
title: WebGazer.js Tracks Where a Visitor Looks
description: "WebGazer.js is a JavaScript library that tracks a visitor's eyes and estimates the point on the screen they are looking at. It runs in real time in the browser, uses the webcam, and does not send the video to a server."
---

WebGazer.js is a JavaScript library that tracks a visitor's eyes and estimates the point on the screen they are looking at. It runs in real time in the browser, uses the webcam, and does not send the video to a server.

![](https://1.bp.blogspot.com/-U2FpDKE-uPY/V0qHwxldpOI/AAAAAAAAWK4/Qq3E3Z0I-M8Z8F_slgkZCDtvp5x67oGkQCK4B/s1600/Screenshot%2Bfrom%2B2016-05-29%2B13-09-23.png)

## What stands out

- Real-time prediction on most browsers (Chrome, Firefox, Opera, Edge).
- No special hardware. A webcam is enough.
- It trains itself. Clicks and mouse movement calibrate it.
- Easy to drop in and use.
- It can predict more than one gaze point.

## Use it

Add webgazer.js to the site:

```html
<!-- Note: RawGit CDN is deprecated. Use npm or download the library directly from GitHub -->
<script src="https://cdn.rawgit.com/brownhci/WebGazer/master/build/webgazer.js" type="text/javascript"></script>
```

`webgazer.begin()` starts collecting data so it can train on the eyes.

```javascript
webgazer.setGazeListener(function(data, elapsedTime) {
    if (data == null) {
        return;
    }
    var xprediction = data.x; //these x coordinates are relative to the viewport
    var yprediction = data.y; //these y coordinates are relative to the viewport
    console.log(elapsedTime); //elapsed time is based on time since begin was called
}).begin();

// Lấy dữ liệu prediction realtime

var prediction = webgazer.getCurrentPrediction();
if (prediction) {
    var x = prediction.x;
    var y = prediction.y;
};

```

Full usage is on the homepage: [https://webgazer.cs.brown.edu/#usage](https://webgazer.cs.brown.edu/#usage)
Examples: [https://webgazer.cs.brown.edu/#examples](https://webgazer.cs.brown.edu/#examples)

- [Github](https://github.com/brownhci/WebGazer)
- [Documentation](https://webgazer.cs.brown.edu/documentation/)
- [API Docs](https://github.com/brownhci/WebGazer/wiki/Top-Level-API)

Not recommended if you have crossed eyes, squinting eyes, or a lazy eye.
