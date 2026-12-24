---
title: "Teleconsole: Share a Remote Console"
description: "Teleconsole is a free service for sharing a terminal session with someone else, like TeamViewer for the terminal."
---

Teleconsole is a free service for sharing a terminal session with someone else, like TeamViewer for the terminal.

![](https://4.bp.blogspot.com/-SyehZxOfseM/WIlfpz8ZHGI/AAAAAAAAioQ/RZdJWwM9zwQttiAcu1ECPU4pk-hNVrFlACK4B/s640/full-screen-teleconsole.gif)

## Install

```
curl https://www.teleconsole.com/get.sh | sh
```

## Use it

On machine A, start teleconsole

```
duyetdev@duyet:~$ teleconsole
Starting local SSH server on localhost...
Requesting a disposable SSH proxy on as.teleconsole.com for duyetdev...
Checking status of the SSH tunnel...
```

[![](https://1.bp.blogspot.com/-gTY_lNouy1M/WIlisbyQlHI/AAAAAAAAioY/SC_KP1RKxXsrOYjDUvQJefHpaye4bW_gwCLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-42-26.png)](https://1.bp.blogspot.com/-gTY_lNouy1M/WIlisbyQlHI/AAAAAAAAioY/SC_KP1RKxXsrOYjDUvQJefHpaye4bW_gwCLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-42-26.png)

On machine B, join A's session

```
teleconsole join as3b9434bd56d094530a9c002e9b9562c1******
```

[![](https://4.bp.blogspot.com/-sNR2s0CLJ3I/WIljEFYmoJI/AAAAAAAAioc/OE5x8h4XIeExKYtoZ2UIA0Ak0yueAtgawCLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-44-04.png)](https://4.bp.blogspot.com/-sNR2s0CLJ3I/WIljEFYmoJI/AAAAAAAAioc/OE5x8h4XIeExKYtoZ2UIA0Ak0yueAtgawCLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-44-04.png)

Or open the web UI that Teleconsole provides

[![](https://4.bp.blogspot.com/-LJ9L5Ur3d-k/WIljqxnokII/AAAAAAAAiok/muVUPTNyUZUKBQFX7lFftTXQF1ycQ0GhACLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-49-01.png)](https://4.bp.blogspot.com/-LJ9L5Ur3d-k/WIljqxnokII/AAAAAAAAiok/muVUPTNyUZUKBQFX7lFftTXQF1ycQ0GhACLcB/s1600/Screenshot%2Bfrom%2B2017-01-26%2B09-49-01.png)

[Demo video on YouTube](https://www.youtube.com/watch?v=R8CnrnquS_s)
