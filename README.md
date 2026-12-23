# Sizlate

Sizlate is an HTML templating engine.

It has no special syntax. Your templates are valid HTML, and you fill them in using CSS selectors. It works in Node and in the browser.

```sh
npm install sizlate
```

```js
var sizlate = require('sizlate')

sizlate.render('<div><a></a></div>', { 'div a': 'UPDATED' })
// <div><a>UPDATED</a></div>
```

## Values

Each selector is given a value, which says what to do with every element it matches.

| Value | What happens |
| --- | --- |
| A string or number | Becomes the content of the element **as HTML**, or the `value` of an `<input>` |
| An object | Sets text, classes and attributes, or looks inside the element |
| An array | Repeats the element, once for each value in the array |
| `false` or `[]` | Removes the element |
| `null`, `undefined`, `true` or `''` | Leaves the element as it is |

### Text that isn't yours

A plain string goes in as HTML. If it came from a visitor, or might hold a `<` or an `&`, use `innerText`, which escapes it:

```js
sizlate.render('<p></p>', { p: { innerText: 'Fish & <b>chips</b>' } })
// <p>Fish &amp; &lt;b&gt;chips&lt;/b&gt;</p>
```

`innerText` is also how to empty an element. `''` on its own leaves the words in the template where they are, but `{ innerText: '' }` takes them out.

### Objects

```js
var html = '<a class="link">old</a>'
var selectors = {
  a: {
    className: 'external',
    href: 'http://yahoo.com',
    title: 'yahoo',
    innerText: 'Yahoo'
  }
}
sizlate.render(html, selectors)
// <a class="link external" href="http://yahoo.com" title="yahoo">Yahoo</a>
```

| Key | What it does |
| --- | --- |
| `innerText` | Sets the content, escaped |
| `innerHTML` | Sets the content, not escaped |
| `className` | Adds to the classes already there |
| `selectors` | Applies more selectors inside this element |
| Anything else | Sets the attribute of that name. `null` removes it |

`false` is written into an attribute as text, which suits `aria-expanded`. To take off an attribute such as `disabled`, use `null`.

### Arrays

Keep one example of the item in the template. It is repeated in the place where it was found:

```js
var html = '<ul><li></li><li class="last">The end</li></ul>'
var selectors = {
  'li:not(.last)': ['one', 'two', { className: 'big', innerText: 'three' }]
}
sizlate.render(html, selectors)
// <ul><li>one</li><li>two</li><li class="big">three</li><li class="last">The end</li></ul>
```

A `false` in the array is left out, which saves filtering the list first.

### Nesting

`selectors` looks only inside the element that was matched. Along with arrays, it lets one object describe a whole page:

```js
var html = '<section><h2></h2><ul><li></li></ul></section>'
var years = [
  { name: '2026', posts: ['Tents', 'Boats'] },
  { name: '2025', posts: ['Trains'] }
]
var selectors = {
  section: years.map((year) => ({
    selectors: { h2: year.name, li: year.posts }
  }))
}
sizlate.render(html, selectors)
// <section><h2>2026</h2><ul><li>Tents</li><li>Boats</li></ul></section>
// <section><h2>2025</h2><ul><li>Trains</li></ul></section>
```

### Changing what is there

Any key of an object, apart from `selectors`, takes a function that is given the old value and returns the new one:

```js
sizlate.render('<a href="/about">About</a>', {
  a: { href: (href) => 'http://yahoo.com' + href }
})
// <a href="http://yahoo.com/about">About</a>
```

Or a regular expression and what to put in its place:

```js
sizlate.render('<a>existing text</a>', {
  a: { innerText: { regex: /existing ([a-z]+)/ig, value: 'new $1' } }
})
// <a>new text</a>
```

With `className`, the result is added to the classes already there. If a function returns nothing, that element is left alone.

## Finding selectors that match nothing

If a class is renamed in the template, its selector stops matching and the content doesn't appear. Ask Sizlate to tell you:

```js
sizlate.render('<p class="intro"></p>', { '.introduction': 'Hello' }, { warn: true })
// Sizlate: nothing matches ".introduction"
```

It is off by default, because a selector may be meant for only some templates. A selector whose value adds nothing, such as `false` or an empty list, isn't reported, and each selector is reported once per render.

To do something else with the warnings, such as failing a build, give a function. It gets the message, and an array of the selectors that lead to the one that didn't match:

```js
sizlate.render(html, selectors, {
  warn: (message, path) => { throw new Error(message) }
})
```

## In the browser

Bundlers that read the `module` field of `package.json` use the browser version. Without a bundler, load `sizlate-module-min.mjs`.

Give it a string to get a string back, or a DOM node to change that node in the page:

```js
import sizlate from './sizlate-module-min.mjs'

sizlate.render(document.getElementById('area'), { div: 'new content' })
```

A string that holds a whole page, with its `<html>` and `<head>`, only works on the server.

## API

### `render(html, selectors, options)`

- `html` is a string, a DOM node in the browser, or a Cheerio node on the server. On the server you always get a string back.
- `selectors` is an object, or an array of objects to apply one after another. It isn't changed, so you can use it again.
- `options.warn` is `true` or a function. See above.

### `classifyKeys(data, options)`

Turns the keys of an object, or of each object in an array, into class selectors:

```js
sizlate.classifyKeys([{ name: 'Ann' }, { name: 'Bob' }])
// [{ '.name': 'Ann' }, { '.name': 'Bob' }]
```

With `{ classifyKeys: false }` it returns the data as it was.

## With Eleventy

[eleventy-sizlate](https://github.com/simonmcmanus/eleventy-sizlate) uses Sizlate for Eleventy layouts.

## Developing

- `npm run test:server` runs the tests in Node.
- `npm run test:client` runs them in Chrome. Tests in `spec` run in both, and those in `spec/server` and `spec/client` in one.
- `npm run build` makes the two browser files, which are kept in the repo. Run it when you change anything in `lib` or `client`.

There are more examples in [/examples](examples), and changes are listed in the [changelog](CHANGELOG.md).
