---
title: A flat theme for Sublime Text
description: "Sublime Text is an extremely powerful editor with many useful plugins, and you can install them easily, right from the editor. A lot of web developers use it and like it. Another strength is that you can extend Sublime Text through plugins, themes, and more, written in Python."
---

Sublime Text is an extremely powerful editor with many useful plugins, and you can install them easily, right from the editor. A lot of web developers use it and like it. Another strength is that you can extend Sublime Text through plugins, themes, and more, written in Python.
Today I will show you how to change the Sublime Text UI, so you get less bored coding all year on the same tired old look :))

## Install Package Control

Package Control lets you install everything straight into Sublime from the IDE's main screen. Skip this step if you already have it.

Press `Ctrl + \`` to open the Sublime console, then paste the snippet below.

Sublime Text 3:

```
import urllib.request,os,hashlib; h = 'eb2297e1a458f27d836c04bb0cbaf282' + 'd0e7a3098092775ccb37ca9d6b2e4b7d'; pf = 'Package Control.sublime-package'; ipp = sublime.installed_packages_path(); urllib.request.install_opener( urllib.request.build_opener( urllib.request.ProxyHandler()) ); by = urllib.request.urlopen( 'http://packagecontrol.io/' + pf.replace(' ', '%20')).read(); dh = hashlib.sha256(by).hexdigest(); print('Error validating download (got %s instead of %s), please try manual install' % (dh, h)) if dh != h else open(os.path.join( ipp, pf), 'wb' ).write(by)
```

For Sublime Text 2:

```
import urllib2,os,hashlib; h = 'eb2297e1a458f27d836c04bb0cbaf282' + 'd0e7a3098092775ccb37ca9d6b2e4b7d'; pf = 'Package Control.sublime-package'; ipp = sublime.installed_packages_path(); os.makedirs( ipp ) if not os.path.exists(ipp) else None; urllib2.install_opener( urllib2.build_opener( urllib2.ProxyHandler()) ); by = urllib2.urlopen( 'http://packagecontrol.io/' + pf.replace(' ', '%20')).read(); dh = hashlib.sha256(by).hexdigest(); open( os.path.join( ipp, pf), 'wb' ).write(by) if dh == h else None; print('Error validating download (got %s instead of %s), please try manual install' % (dh, h) if dh != h else 'Please restart Sublime Text to finish installation')
```

Press Enter and wait until it finishes installing.
Press Ctrl + Shift + P and type "Package Control". If you see this, it worked.

![](https://3.bp.blogspot.com/-sa830MyF-Pc/Va0kRlvZo9I/AAAAAAAACp4/gaw6hL08lPM/s1600/Screenshot%2Bfrom%2B2015-07-20%2B23%253A30%253A29.png)

## Install a theme through Package Control

The theme I am using below is itg.flat. To install it:

1. Ctrl + Shift + P
2. Type `Install Package`, press Enter.
3. Type `itg.flat`, press Enter, and wait a moment.

![](https://3.bp.blogspot.com/-_C9oEjU0vic/Va0lXnXGdnI/AAAAAAAACqE/mjQjBLtmoyE/s1600/Screenshot%2Bfrom%2B2015-07-20%2B23%253A42%253A56.png) 4. Open the menu: References > Settings - User 5. Add the following JSON to the Settings - User file, then save it.

[![](https://2.bp.blogspot.com/-MDvC1cBAQ7Q/Va0lqiG-IZI/AAAAAAAACqM/WYRRgPlpBbo/s1600/Screenshot%2Bfrom%2B2015-07-20%2B23%253A44%253A59.png)](https://2.bp.blogspot.com/-MDvC1cBAQ7Q/Va0lqiG-IZI/AAAAAAAACqM/WYRRgPlpBbo/s1600/Screenshot%2Bfrom%2B2015-07-20%2B23%253A44%253A59.png)

You can also tweak a few more settings from the guide file.

Flat result:

![](https://3.bp.blogspot.com/-mzN6sZ-oJGI/Va0md3gGRXI/AAAAAAAACqY/UzMegyeklVE/s1600/Screenshot%2Bfrom%2B2015-07-20%2B23%253A48%253A24.png)

You can also open the Package Control site at [https://packagecontrol.io](https://packagecontrol.io/).
Search for the theme you want, copy the theme name, then install it in Sublime Text the same way as above.
