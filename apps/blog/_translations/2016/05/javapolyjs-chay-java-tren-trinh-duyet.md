---
title: "JavaPoly.js: Run Java in the Browser"
description: "JavaPoly polyfills a native JVM. You can import a JAR, compile Java, and run it directly in the browser. The library is written in JavaScript."
---

JavaPoly polyfills a native JVM. You can import a JAR, compile Java, and run it directly in the browser. The library is written in JavaScript.

[![](https://3.bp.blogspot.com/-0PVYXnZKPos/Vz9CsMIpfnI/AAAAAAAAVi0/MHADr9GRYt4DooMtDYj-DesgH9Ba3KcMACK4B/s1600/f1s7ah2zp9vghd2hth1a.jpg)](https://blog.duyet.net/2016/05/javapolyjs-chay-java-tren-trinh-duyet.html)

```html
<!-- Include the Polyfill -->
<script src="https://www.javapoly.com/javapoly.js"></script>

<!-- Include your favorite Java libraries (jar files) -->
<script
  type="text/java"
  src="http://www.yourdomain.com/jimboxutilities.jar"
></script>

<!-- Write your Java code -->
<script type="text/java">
  package com.demo;
  import com.javapoly.dom.Window;

  public class Greeter
  {
    public static void sayHello(String name)
    {
      Window.alert("Hello " + name + ", from Java!");
    }
  }
</script>

<!-- Invoke your Java code from Javascript -->
<script type="text/javascript">
  com.demo.Greeter.sayHello('world')
</script>
```

Looks neat. I have not thought about the performance, or what I would actually use it for.
