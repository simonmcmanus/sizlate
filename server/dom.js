'use strict'

// Every function here has a twin in client/dom.js, which the browser build uses instead.
var cheerio = require('cheerio')

var parse = function (html) {
  return cheerio.load(html, { xml: { xmlMode: false, encodeEntities: 'utf8' } }, false).root()
}

// Text inside these is written out as it is, so it has to be escaped first. A noscript matters most, as
// its contents are read as HTML when JavaScript is off.
var notEscaped = 'noscript, iframe, noembed, noframes'

var eachTextIn = function ($nodes, change) {
  $nodes.contents().each(function (_, child) {
    if (child.type === 'text') {
      child.data = change(child.data)
    }
  })
}

// The parser leaves entities in a textarea alone, and they would then be escaped a second time.
// This checks first, in case a later version of the parser puts that right.
var leavesTextareas = parse('<textarea>&amp;</textarea>').text() !== '&'
var decode = function (text) {
  return parse('<title>' + text.replace(/</g, '&lt;') + '</title>').text()
}

// Cheerio's default parser drops the doctype, html, head and body unless told that it has a whole page.
// This one keeps whatever is in the template, and leaves characters such as é as they are.
exports.load = function (str) {
  var $root = parse(str)
  if (leavesTextareas) {
    eachTextIn($root.find('textarea'), decode)
  }
  return $root
}

// what render gives back.
exports.output = function ($root, isString) {
  var $escape = $root.find(notEscaped).addBack(notEscaped)
  if ($escape.length > 0 && !isString) {
    // The node belongs to the caller, so escape a copy.
    $root = $root.clone()
    $escape = $root.find(notEscaped).addBack(notEscaped)
  }
  eachTextIn($escape, function (text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  })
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
  // As in a browser, what goes into a script or style is not read as HTML.
  if (/^(script|style)$/i.test($node[0].name)) {
    $node.text(String(markup))
  } else {
    $node.empty().append(exports.load(String(markup)).contents())
  }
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
