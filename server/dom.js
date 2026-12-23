'use strict'

// Every function here has a twin in client/dom.js, which the browser build uses instead.
var cheerio = require('cheerio')

// Parsed as a fragment, a page would lose its doctype, html, head and body.
var LEADING_COMMENT = /^\s*<!--[\s\S]*?-->/
var WHOLE_PAGE = /^\s*<(!doctype|html)(?=[\s>])/i
var HEAD_OR_BODY = /^\s*<(head|body)(?=[\s>])/i

exports.load = function (str) {
  var start = str
  while (LEADING_COMMENT.test(start)) {
    start = start.replace(LEADING_COMMENT, '')
  }
  if (WHOLE_PAGE.test(start)) {
    return cheerio.load(str).root()
  }
  var part = HEAD_OR_BODY.exec(start)
  if (part) {
    return loadPart(str, part[1].toLowerCase())
  }
  return cheerio.load(str, null, false).root()
}

// The parser adds the html, head and body that a page should have. Take out the ones that weren't in the template.
var loadPart = function (str, firstTag) {
  var $ = cheerio.load(str)
  if (firstTag === 'body') {
    $('head').remove()
  } else if (!/<body[\s>]/i.test(str)) {
    $('body').remove()
  }
  return $('html')
}

// what render gives back.
exports.output = function ($root) {
  return $root.html()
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
