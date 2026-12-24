---
title: Create React Apps
description: "Facebook released a new tool, Create React App, that generates a React starter project."
---

Big news for the [React community this week](http://saveto.co/AIqXFq)! Facebook released a new tool, **Create React App**, that generates a React starter project. Install is fast and you do not configure anything (react, webpack, ...). The project stays small, without too many dependencies. A quick look at the tool.

[![](https://3.bp.blogspot.com/-HahL2Dcmo7o/V5Vz1SQORXI/AAAAAAAAaMM/HomR1n60e4oKER20VhEDSIZQag-nQqptwCK4B/s1600/create-react-app.png)](https://blog.duyet.net/2016/07/create-react-apps.html#.V5V54XV97OQ)
When you need Redux, React Router, and the rest, you can `npm install` them later.

## Quick Start

Install create-react-app with npm, and add the `-g` flag (for "globally").

```bash
sudo npm install -g create-react-app
```

After install, use create-react-app to generate a project:

```bash
create-react-app hello-awesomeness && cd hello-awesomeness
```

Wait until the required packages finish installing. create-react-app also configures the app for you. When it is done, the project looks like this:

```bash
favicon.ico
index.html
package.json
node_modules/
README.md
src/
   App.css
   App.js
   index.css
   index.js
   logo.svg
```

Finally, to build and run:

```bash
npm start
```

You can start coding the new project right away, without a pile of setup steps.

![](https://3.bp.blogspot.com/-uMo1EyHerQg/V5V49HgNy_I/AAAAAAAAaMY/R9jonvqbrqo3B0l7H8wtzZ-kTpuYPwFJgCLcB/s1600/create-react-app.png)

## References

- [https://github.com/facebookincubator/create-react-app](http://saveto.co/AIqXFq)
- [Create React App: The Fast, Official, and Build-Free Way to Create React Projects](https://daveceddia.com/create-react-app-official-project-generator/)
