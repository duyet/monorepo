---
title: "React + Redux basics, part 1: Components, JSX, Props, and State"
description: "I am writing a series on React, combined with the Redux model, using Webpack to bundle, and Sails.js as the RESTful API server."
---

I am writing a series on [React](https://facebook.github.io/react), combined with the [Redux](https://github.com/reactjs/redux) model, using Webpack to bundle, and Sails.js as the RESTful API server.

[![](https://3.bp.blogspot.com/-BE6HQe1NzmM/V2rk2jjMk8I/AAAAAAAAYAs/7yUcpn2MzPIWPTxqZ6eZ3S84OHd5opEOwCK4B/s400/React%2B1.0.png)](https://blog.duyet.net/2016/06/react-redux-chap-1.html)

Some things you should know first

- Node.js, NPM
- Sails.js: see the [introduction to Sails.js](https://blog.duyet.net/2015/08/gioi-thieu-sailsjs-framework.html#.V2q8nYN97nU)
- Webpack
- Using Ubuntu (Windows is similar)

## React Component

React.JS is a Javascript library for building user interfaces. React is often compared to the View in MVC.
React is built around components, not templates like other frameworks.

You create a component by calling `createClass` on the React object.

```jsx
var HelloMessage = React.createClass({
  render: function() {
    return <div>Hello {this.props.name}</div>;
  }
});

ReactDOM.render(<HelloMessage name="Duyệt" />, document.body);
```

`createClass` takes one argument, an object that describes the component. That object holds all the methods that make up the component. The most important method is `render`. It runs when the component is ready to be rendered onto the page.
In later posts I will push ES6 classes instead.

## JSX — Javascript Syntax Extension

In the example above, I wrote HTML inside a Javascript file. That is just a syntax extension of Javascript. With it you can write Javascript with XML-like tags. Under the hood, the tags are function calls. They get transformed in React code and end up as HTML and Javascript in the DOM tree.

A JSX render is the clearest description of what will show up.

## Props & State

Two important properties of a React component are Props and State. The difference is a bit hard to get at first, at least as concepts. Once you start coding, you separate the two quickly.

![](https://3.bp.blogspot.com/-FHsVtE24scg/V2rmbUfJytI/AAAAAAAAYBA/yGNf4ZsC2S46HVyteDYaqlsr7VA-TGslgCK4B/s400/screencapture-aeflash-com-imgs-data_flow2-svg-1466623529000.png)

- State represents the component's "state". State is private and can only be changed inside the component itself.
- Props are external, and the component does not control them. They are passed down the hierarchy, or simply from parent to child. In `<HelloMessage name="Duyệt" />` above, `name` is a prop.

State changes. Props are read-only inside each component. We will go through that in later parts.

## A first simple React app

### 1. Create the project folder, set up package.json and Webpack.

Create the project folder.

```bash
mkdir react-ex1 && cd $_
```

Set up `package.json`.

```bash
npm init
```

Fill in the fields as in the screenshot:

[![](https://3.bp.blogspot.com/-BG5hFSC-JH8/V2rSS7ZFKbI/AAAAAAAAX_U/cOVSWB8dB1geGAcwQe6UsZQDlwGBdt3hACLcB/s1600/_react-1.png)](https://3.bp.blogspot.com/-BG5hFSC-JH8/V2rSS7ZFKbI/AAAAAAAAX_U/cOVSWB8dB1geGAcwQe6UsZQDlwGBdt3hACLcB/s1600/_react-1.png)

You get a package.json that stores the project's package info.

### 2. Install React + Webpack + Babel

Install React, Webpack, and Babel (to write ES6) with these commands:

```bash
npm i react react-dom --save # Install React
npm i babel babel-core babel-loader babel-preset-es2015 babel-preset-react webpack --save-dev
npm i -g webpack # Webpack global
npm i -g static-html-server # Static server để giả lập server HTTP
```

### 3. Configure Webpack

Create `webpack.config.js` with this content:

```javascript
var webpack = require('webpack');
var path = require('path');

var BUILD_DIR = path.resolve(__dirname, 'build');
var APP_DIR = path.resolve(__dirname, 'src');

var config = {
    entry: APP_DIR + '/index.jsx',
    output: {
        path: BUILD_DIR,
        filename: 'bundle.js'
    },
    module: {
        loaders: [{
            test: /.jsx?$/,
            loader: 'babel-loader',
            exclude: /node_modules/,
            query: { presets: ['es2015', 'react'] }
        }],
    },
};

module.exports = config;
```

And a folder layout like this:

[![](https://4.bp.blogspot.com/-r2qmxSXqm2k/V2rWi5K8MsI/AAAAAAAAX_k/K6uv74Zde08ZlcAYkZaCSHnSgBS9zohMACK4B/s1600/_react_2.png)](https://4.bp.blogspot.com/-r2qmxSXqm2k/V2rWi5K8MsI/AAAAAAAAX_k/K6uv74Zde08ZlcAYkZaCSHnSgBS9zohMACK4B/s1600/_react_2.png)

### 4. React Component <App />

Create `src/index.jsx` with this content:

```jsx
import React from 'react';
import { render } from 'react-dom';

class App extends React.Component {
  render() {
    return (
      <div>Hello World!</div>
    );
  }
}

render(<App />, document.getElementById('app'));
```

And `index.html`:

```html
<!DOCTYPE html>
<html>
<head>
 <title>React by @duyet</title>
</head>
<body>
 <div id="app"></div>
 <script type="text/javascript" src="./build/bundle.js"></script>
</body>
</html>
```

When that is done, start webpack to build the whole source into `build/bundle.js`, which `index.html` loads.

[![](https://1.bp.blogspot.com/-wliVdNybXQY/V2rZqMQkEeI/AAAAAAAAX_w/JGv8wpbUtfoLgzSUAWUrlUaFQOpzq7k_QCK4B/s1600/_react-3.png)](https://1.bp.blogspot.com/-wliVdNybXQY/V2rZqMQkEeI/AAAAAAAAX_w/JGv8wpbUtfoLgzSUAWUrlUaFQOpzq7k_QCK4B/s1600/_react-3.png)

Open a new terminal and use `static-html-server` to start a static server.

[![](https://4.bp.blogspot.com/-kICoxXoeiUg/V2raa0R0uZI/AAAAAAAAX_8/kKZJHe2mJa0n2rD4ZH1xbSp0_4tzsNiPwCK4B/s1600/_react-4.png)](https://4.bp.blogspot.com/-kICoxXoeiUg/V2raa0R0uZI/AAAAAAAAX_8/kKZJHe2mJa0n2rD4ZH1xbSp0_4tzsNiPwCK4B/s1600/_react-4.png)

Then open `http://localhost:7788` in the browser.

[![](https://4.bp.blogspot.com/-LYitq5P93h4/V2ra5p85bOI/AAAAAAAAYAE/paXWTLZCttwGAVwESHYOpUrG-b5KFGxSACK4B/s1600/_react_5.png)](https://4.bp.blogspot.com/-LYitq5P93h4/V2ra5p85bOI/AAAAAAAAYAE/paXWTLZCttwGAVwESHYOpUrG-b5KFGxSACK4B/s1600/_react_5.png)

That is the Hello World intro with React and Webpack.
Webpack with `--watch` rebuilds whenever a source file changes, so you do not rerun webpack on every build.

### 5. Using Props

The next example shows how to use components and props in React.
Create `src/Hello.jsx` with this content:

```jsx
import React, { PropTypes, Component } from 'react';

export default class Message extends Component {
  render() {
    return (
      <div>Hello { this.props.name }</div>
    );
  }
}

Message.propTypes = {
 name: PropTypes.string.isRequired
}
```

And update `src/index.jsx` like this:

```jsx
import React from 'react';
import { render } from 'react-dom';
import Message from './Message.jsx';

class App extends React.Component {
  render() {
    return (
      <div>
       <Message name='Duyệt' />
      </div>
    );
  }
}

render(<App />, document.getElementById('app'));
```

As you can see, `index.jsx` imports the Message component. In the `render()` of `<App />` it uses `<Message />` like an HTML tag and passes `name="Duyệt"`. That is `props.name`.

The Message component receives that prop and uses it as `this.props.name`.

Reload the browser to see the result:

[![](https://2.bp.blogspot.com/-ZwpbyhibzSM/V2rfOQhY8jI/AAAAAAAAYAU/jo6JoN_MPtwYhMO8qQACrr2wkKn8InzgQCK4B/s1600/_react_6.png)](https://2.bp.blogspot.com/-ZwpbyhibzSM/V2rfOQhY8jI/AAAAAAAAYAU/jo6JoN_MPtwYhMO8qQACrr2wkKn8InzgQCK4B/s1600/_react_6.png)

### 6. Using State and events

React focuses on the view. State in React is strong, but React itself does not give you event handling or 2-way binding. You handle those by hand from the DOM's default events.

Add an `<input />` and an `onChange` function to `<App />`.

```jsx
import React from 'react';
import { render } from 'react-dom';
import Message from './Message.jsx';

class App extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      name: 'Duyệt'
    }
  }

  onChange(e) {
    this.setState({name: e.target.value});
  }

  render() {
    return (
      <div>
        <input type='text' onChange={this.onChange.bind(this)} />
        <Message name={this.state.name} />
      </div>
    );
  }
}

render(<App />, document.getElementById('app'));
```

1. We start state with `{ name:  'Duyệt' } `
2. `onChange` runs every time the input box changes. The input value updates state `name` through `setState`
3. `state.name` is passed into the component through `props`
4. Every time `state.name` changes, `<Message />` renders again. See the result in the browser.

![](https://3.bp.blogspot.com/-bnFowNNwjo4/V2riRkfIM_I/AAAAAAAAYAg/1KDbCrfYa-AF9npMVy6494lM92T3cgGZACK4B/s1600/_react_7.png)

### 7. Using Node.js libraries

Use Webpack to build the bundle and NPM to manage packages. You can also use Node.js libraries (lodash, moment, crypt, ...) easily. Install with NPM and import them.

## Wrap-up

I walked through a basic app with React and Webpack, and the two pieces Props and State.
The next part covers Virtual DOM, a TODO List app, loading CSS straight into JSX, and the methods that drive the React lifecycle.

Source code: [https://github.com/labx-tech/react-redux-training/tree/master/react-week-1](https://github.com/labx-tech/react-redux-training/tree/master/react-week-1)
Follow along, or [subscribe to new posts by email here](http://saveto.co/sfZ60w).

See also: [8 things a React.js beginner should know](https://blog.duyet.net/2016/06/8-dieu-reactjs-beginner-nen-biet.html#.V35k3qx97IU)
