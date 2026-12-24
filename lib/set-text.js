'use strict'

var dom = require('../server/dom')

// A browser doesn't decode entities inside these elements, so text can't be escaped in the usual
// way. Break up anything that would end the element early instead.
var rawText = {
  // \u003c means the same as < inside a string in JSON or JavaScript.
  SCRIPT: [/<(?=\/?script)/gi, '\\u003c'],
  STYLE: [/<(?=\/style)/gi, '\\3c '],
  IFRAME: [/<(?=\/iframe)/gi, '&lt;'],
  NOEMBED: [/<(?=\/noembed)/gi, '&lt;'],
  NOFRAMES: [/<(?=\/noframes)/gi, '&lt;'],
  NOSCRIPT: [/<(?=\/noscript)/gi, '&lt;'],
  XMP: [/<(?=\/xmp)/gi, '&lt;']
}

/**
 * Puts text into a node. In the case of an input that means its value.
 * @param {object} $node - a single dom node
 * @param {string|number} text - it is escaped
 */
module.exports = function ($node, text) {
  var tag = dom.getTag($node)
  if (tag === 'INPUT') {
    dom.setAttribute($node, 'value', text)
    return
  }
  var raw = rawText[tag]
  dom.setText($node, raw ? String(text).replace(raw[0], raw[1]) : text)
}
