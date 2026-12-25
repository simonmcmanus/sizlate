# Sizlate

Sizlate is an HTML templating engine.

It has no special syntax. Your templates are valid HTML, and you fill them in using CSS selectors. It works in Node (20.18.1 or later) and in the browser.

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
| A string or number | Becomes the text of the element, the `value` of an `<input>`, or the chosen option of a `<select>` |
| An object | Sets text, classes and attributes, or looks inside the element |
| An array | Repeats the element, once for each value in the array |
| `false` or `[]` | Removes the element |
| `null`, `undefined` or `true` | Leaves the element as it is |

Anything else, such as a `Date` or a function, throws an error, so turn a date into a string first. So does an object where text is wanted, as in `{ li: { a: { href: '/' } } }`, which is nearly always a missing `selectors`.

### Text and HTML

Strings are escaped, so words from a visitor, or with a `<` or an `&` in them, are safe:

```js
sizlate.render('<p></p>', { p: 'Fish & <b>chips</b>' })
// <p>Fish &amp; &lt;b&gt;chips&lt;/b&gt;</p>
```

When you do have HTML to add, say so with `innerHTML`. Only use it for HTML that you trust:

```js
sizlate.render('<p></p>', { p: { innerHTML: 'Fish &amp; <b>chips</b>' } })
// <p>Fish &amp; <b>chips</b></p>
```

An empty string clears what is there. To leave the words in the template where they are, give `null`.

The contents of `<script>` and `<style>` can't be escaped in the same way, so Sizlate only stops a string from closing them early. In a script, `<` becomes `\u003c` where it would do that, which means the same inside a JSON or JavaScript string. It is still up to you to build valid JSON or JavaScript, for example with `JSON.stringify`.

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
| `innerText` | Sets the content, escaped, as a plain string does |
| `innerHTML` | Sets the content, not escaped |
| `className` | Adds to the classes already there |
| `selectors` | Applies more selectors inside this element |
| Anything else | Sets the attribute of that name. `null` removes it |

`false` is written into an attribute as text, which suits `aria-expanded`. To take off an attribute such as `disabled`, use `null`.

### Dropdowns

A string given to a `<select>` chooses the option with that value, or with that text if it has no value. If there is no such option the choice is left as it was, and `warn` reports it:

```js
sizlate.render('<select><option value="gb">Britain</option><option value="fr">France</option></select>', {
  select: 'fr'
})
// <select><option value="gb">Britain</option><option value="fr" selected="">France</option></select>
```

To fill a dropdown, give its `option` an array:

```js
{ select: { selectors: { option: [{ value: 'gb', innerText: 'Britain' }] } } }
```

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

It is off by default, because a selector may be meant for only some templates. A selector whose value adds nothing, such as `false`, `''` or an empty list, isn't reported, and each selector is reported once per render.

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

The browser uses its own selector engine, so jQuery extras such as `:first` and `:contains()` only work on the server.

## API

### `render(html, selectors, options)`

- `html` is a string, a DOM node in the browser, or a Cheerio node on the server. On the server you always get a string back, and for a Cheerio node it includes the element itself.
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

## Upgrading to version 6

Four things can change what your templates produce.

1. **Strings are escaped.** Wherever a string holds HTML, wrap it:

   ```js
   // before
   { main: '<p>Hello</p>' }
   // after
   { main: { innerHTML: '<p>Hello</p>' } }
   ```

   The same goes for strings in an array. If you missed one, you will see the tags as words on the page. Searching what you build for `&lt;` finds them.

2. **An empty string clears the element.** It used to leave the words in the template. If you relied on that, give `null` when there is nothing to show:

   ```js
   { h1: title || null }
   ```

3. **Repeated items stay in place.** They used to move to the end of their parent, after anything that followed them. If your template or CSS worked around that, take the workaround out.

4. **Values that can't be written now throw.** An object without `selectors` used to write `[object Object]`, and a `Date` or a function did nothing. A string given to a `<select>` now chooses an option, where it used to replace them all.

It also needs Node 20.18.1 or later. The [changelog](CHANGELOG.md) lists everything else.

## Developing

- `npm run test:server` runs the tests in Node.
- `npm run test:client` runs them in Chromium. Install it once with `npx playwright install chromium`, or set `CHROME_PATH` to a copy you have. Tests in `spec` run in both, and those in `spec/server` and `spec/client` in one.
- `npm run build` makes the two browser files, which are kept in the repo. Run it before each release.

There are more examples in [/examples](examples), and changes are listed in the [changelog](CHANGELOG.md).
