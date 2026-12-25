# Changelog

## 6.0.0

### Needs attention when upgrading

See [Upgrading to version 6](README.md#upgrading-to-version-6) for how to update your templates.

- Plain strings are escaped. Use `{ innerHTML: '...' }` for HTML.
- An empty string clears the element. Use `null` to leave it as it is.
- An object where text is wanted, a `Date` or a function in place of a value now throws. These used to write `[object Object]` or do nothing.
- A string given to a `<select>` chooses an option, and no longer replaces the options.
- On the server, rendering a Cheerio node returns the element as well as what is inside it.
- Needs Node 20.18.1 or later, because Cheerio does.
- Lists can come out in a different order, as repeated items now stay where the original was. See the first few fixes below.

### Added

- `render` takes a third argument. `{ warn: true }` reports selectors that match nothing.
- `classifyKeys` accepts a single object, and its options can be left out.

### Fixed

- Runs on the latest Cheerio, 1.2, as 5.0.0 was meant to bring in Cheerio 1. The 5.0.0 on npm was packed with Cheerio 0.22 by mistake, and functions and regular expressions did nothing on `innerText` there.
- A whole page keeps its doctype, `<html>`, `<head>` and `<body>` with Cheerio 1.
- Repeated items stay where the original was, and no longer move to the end of their parent.
- A repeated item at the top level of the template is no longer lost.
- When an array's selector matches in several places, each place gets the list once.
- `false` inside an array leaves that item out. It used to add an empty one.
- An array inside an array works.
- `render` no longer changes the selectors it is given, so they can be used again.
- Functions and regular expressions work on `innerHTML`, and are run for each match and not only the first.
- A regular expression can replace with an empty string, and skips an attribute that isn't there.
- `null` for `innerText` or `innerHTML` leaves the content alone.
- An `<input>` and another element matched by the same selector are each set correctly.
- `classifyKeys` keeps the order of an array.
- In the browser, plain `innerText` works, `null` removes an attribute, and `className` takes several classes or none.
- The type definitions describe the arguments.
- A string can no longer close a `<script>` or `<style>` early, and is escaped inside a `<noscript>`.
- `innerHTML` on a `<script>` or `<style>` is written exactly as given. It used to be read as HTML, which broke code with a `<` or an `&amp;` in it.
- `innerText` on an `<input>` sets its value, as a plain string does.
- A regular expression with no `value` leaves the content alone. It used to write `[object Object]`.
- A BigInt is written like a number. It used to be ignored.
- Characters outside ASCII, such as é and £, are no longer turned into entities.
- In the browser, table rows are kept, images in a string aren't fetched while rendering, selectors no longer match a wrapper around the string, a selector can start with `>`, and an input or textarea that was typed into shows its new value.

### Changed

- The package holds only the files it needs, and Cheerio is installed as a normal dependency and not bundled.

## 5.0.0

- Needs Node 18 or later. It was meant to bring in Cheerio 1, which happened in 6.0.0.
