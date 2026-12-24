---
title: Grunt ENOSPC Error
description: "The Grunt error you hit when it watches files for changes so it can restart the server."
---

The Grunt error you hit when it watches files for changes so it can restart the server.

```
Waiting...Fatal error: watch ENOSPC
```

The fix on Linux is to raise `max_user_watches`:

```
npm dedupe
```

Or:

```
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf && sudo sysctl -p
```
