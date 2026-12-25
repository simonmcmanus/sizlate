'use strict'

// Every function here has a twin in client/dom.js, which the browser build uses instead.
var cheerio = require('cheerio')

// Cheerio's default parser drops the doctype, html, head and body unless told that it has a whole page.
// This one keeps whatever is in the template, and leaves characters such as é as they are.
exports.load = function (str) {
  return cheerio.load(str, { xml: { xmlMode: false, encodeEntities: 'utf8' } }, false).root()
}

// what render gives back.
exports.output = function ($root, isString) {
  // A node that was passed in comes back as itself, and not only what is inside it.
  return isString ? $root.html() : $root.toString()
}

// returns an array of single nodes.
exports.find = function ($node, selector) {
  var $found = $node.find(selector)
  return $found.toArray().map(function (_, i) {
    return $found.eq(i)
  })
}

exports.getMarkup = function ($node) {
  return $node.html()
}

exports.setMarkup = function ($node, markup) {
  $node.html(String(markup))
}

exports.getText = function ($node) {
  return $node.text()
}

exports.setText = function ($node, text) {
  $node.text(String(text))
}

exports.getAttribute = function ($node, attribute) {
  return $node.attr(attribute)
}

// null removes the attribute, and undefined leaves it alone.
exports.setAttribute = function ($node, attribute, value) {
  if (value !== undefined) {
    $node.attr(attribute, value === null ? null : String(value))
  }
}

exports.addClass = function ($node, className) {
  if (className && typeof className === 'string') {
    $node.addClass(className)
  }
}

exports.getTag = function ($node) {
  return $node[0].name.toUpperCase()
}

exports.clone = function ($node) {
  return $node.clone()
}

exports.before = function ($node, $newNode) {
  $node.before($newNode)
}

exports.remove = function ($node) {
  $node.remove()
}
