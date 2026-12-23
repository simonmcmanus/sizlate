# Changelog

## 5.1.0

### Added

- `render` takes a third argument. `{ warn: true }` reports selectors that match nothing.
- `classifyKeys` accepts a single object, and its options can be left out.

### Fixed

- Really uses Cheerio 1. The published 5.0.0 was packed with Cheerio 0.22, and functions and regular expressions did nothing on `innerText` there.
- A whole page keeps its doctype, `<html>`, `<head>` and `<body>`, which the code in 5.0.0 would drop with Cheerio 1.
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

### Changed

- The package holds only the files it needs, and Cheerio is installed as a normal dependency and not bundled. It stays on 1.0, as later versions don't run on Node 18.

## 5.0.0

- Needs Node 18 or later. Meant to use Cheerio 1: see 5.1.0.
