---
title: 8 Things a React.js Beginner Should Know
description: "I have been reading and using React.js for a while. React and React Native are a technology of the future, and they are going to grow fast."
---

> **Note:** This article is from 2016 and reflects React best practices from that era. Many patterns described here are now outdated:
>
> - `React.createClass()` is deprecated (use ES6 classes or functional components with hooks)
> - `propTypes` is now a separate package (`prop-types`)
> - Modern React favors hooks over class components
> - Redux is less commonly used now (Context API, Zustand, etc. are popular alternatives)

I have been reading and using [React.js](https://facebook.github.io/react/index.html) for a while. React and React Native are a technology of the future, and they are going to grow fast.

A few things worth knowing if you are new to React or Redux.

![](https://1.bp.blogspot.com/-KtYQVNUSOhM/V25BbTCHiII/AAAAAAAAYQk/-9QPfR5wy5ImvMrLutGZEklZSuz-0IZkgCK4B/s1600/1-MG736zGtLMBbSkhwu4D3cA.png)

## 1. React is only a view library

React is not an MVC framework like the others. It is a Facebook library that renders the view. There is no M for Model and no C for Controller. You combine it with other libraries. React also has no two-way binding, no Ajax, and so on.

## 2. Keep components small

Any good programmer knows this. The smaller the function or class, the easier it is to understand and maintain. Same with React. Small components match Thinking in React: split the UI into the smallest components you can, so you can reuse them and keep the performance high. How small depends on the team too.

Take a component that shows a list of related posts at the bottom:

```javascript
const LatestPostsComponent = (props) => (
  <section>
    <div>
      <h1>Latest posts</h1>
    </div>
    <div>
      {props.posts.map((post) => (
        <PostPreview key={post.slug} post={post} />
      ))}
    </div>
  </section>
)
```

`<LatestPostsComponent />` only holds an `<h1>`, and each `posts` item is passed to another component, `<PostPreview />`.

## 3. Write functional components

There are a few ways to write a component. First, `React.createClass()`:

```javascript
const MyComponent = React.createClass({
  render: function () {
    return <div className={this.props.className} />
  },
})
```

And with ES6:

```javascript
class MyComponent extends React.Component {
  render() {
    return <div className={this.props.className} />
  }
}
```

React 0.14 also lets you write a component as a function that takes `props`:

```javascript
const MyComponent = (props) => <div className={props.className} />
```

For a large component with a lot of logic, use the first or the second. In most other cases the component has no `state` and only `render()`s from `props`. Use the third form. The app stays clearer, and it is faster.

## 4. Use fewer stateful components

State holds the soul of the app. In a large React app that keeps growing, keep state simple. Prefer stateless components.

- State makes tests harder.
- State is tied to what `render()` shows. Every `render()` you have to ask: has the state been initialized, has it changed, should I render again.
- State only lives inside one component. If you are passing data in and out, a lot of state is unnecessary.

Use state only when you need it, and only when it reflects the real state of the component.

## 5. Combine it with Redux.js

React is only the view, so you need [Redux](http://redux.js.org/), Flux, or some other data-flow model. Right now I see a lot of people on Redux, and the way it thinks is pretty good. After React, keep going and add Redux to your apps.

[![](https://1.bp.blogspot.com/--30x560n-uU/V24_4PXcD3I/AAAAAAAAYQU/vxp2C7rvkNcuGXn8f0WxbyKzNjx-IKzLgCK4B/s640/1-dODKUGyGkF8qeGLrXKWkiA.png)](https://1.bp.blogspot.com/--30x560n-uU/V24_4PXcD3I/AAAAAAAAYQU/vxp2C7rvkNcuGXn8f0WxbyKzNjx-IKzLgCK4B/s1600/1-dODKUGyGkF8qeGLrXKWkiA.png)

Image: code-cartoons.com

Another library worth a look is [Immutable.js](https://facebook.github.io/immutable-js/).

## 6. Always use propTypes

[propTypes](https://facebook.github.io/react/docs/reusable-components.html#prop-validation) defines and constrains props on a React component. propTypes makes it safer for other people to use your components.

```javascript
const ListOfNumbers = (props) => (
  <ol className={props.className}>
    {props.numbers.map((number) => (
      <li>{number}</li>
    ))}
  </ol>
)

ListOfNumbers.propTypes = {
  className: React.PropTypes.string.isRequired,
  numbers: React.PropTypes.arrayOf(React.PropTypes.number),
}
```

In development, if you pass a `props` value of the wrong type, or forget to pass one, React reports an error and you have to check it by hand.
In the example above, `props.className` has to be a `string` and `isRequired` (it must be there). Same idea: `numbers` has to be an `array` of `number`.

## 7. Use JSX, ES6, Babel, Webpack, and NPM

[JSX](https://facebook.github.io/jsx/) (an XML-like syntax extension to ECMAScript) is one of the good parts of React. What you write is what shows up. Pair it with Babel so you can compile and use [the new ES6 features](http://es6-features.org/). [NPM](https://www.npmjs.com/) and [Webpack](https://webpack.github.io/) make packaging easier, and you get more out of the libraries.

## 8. Use the React and Redux dev tools

Last, the React and Redux dev tools are very good. They help you debug and find bugs in the app quickly.

[React dev tools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi?hl=en) can inspect React components in reverse, including the props and state of each one.
Redux Dev Tools is [even better](https://www.youtube.com/watch?v=xsSnOQynTHs). You can watch actions, see why state changed, and jump back to an earlier state. Get Redux Dev Tools on [Github](https://github.com/gaearon/redux-devtools) or the [Chrome Web Store](https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd?hl=en).

[![](https://4.bp.blogspot.com/-VTtgxf13hdo/V24_YXHeb3I/AAAAAAAAYQM/kOlnn_Izy446MH_zpAmgJQfngN1__PWMgCK4B/s1600/react-dev-tools.jpg)](https://4.bp.blogspot.com/-VTtgxf13hdo/V24_YXHeb3I/AAAAAAAAYQM/kOlnn_Izy446MH_zpAmgJQfngN1__PWMgCK4B/s1600/react-dev-tools.jpg)

## References

[A cartoon intro to Redux](http://saveto.co/lm4l1Z)
[React Developer Tools - Chrome Web Store](http://saveto.co/oedqhg)
