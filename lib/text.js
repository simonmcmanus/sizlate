'use strict'

var dom = require('../server/dom')

// A browser doesn't decode entities inside these elements, so text can't be escaped in the usual
// way. Break up anything that would end the element early instead.
// noscript isn't here, as server/dom.js escapes it.
var rawText = {
  // \u003c means the same as < inside a string in JSON or JavaScript.
  SCRIPT: [/<(?=\/?script)/gi, '\\u003c'],
  STYLE: [/<(?=\/style)/gi, '\\3c '],
  IFRAME: [/<(?=\/iframe)/gi, '&lt;'],
  NOEMBED: [/<(?=\/noembed)/gi, '&lt;'],
  NOFRAMES: [/<(?=\/noframes)/gi, '&lt;'],
  XMP: [/<(?=\/xmp)/gi, '&lt;']
}

var optionValue = function ($option) {
  var value = dom.getAttribute($option, 'value')
  return value === undefined ? dom.getText($option).trim() : value
}

// Chooses the option with this value, and says whether there was one.
var choose = function ($select, value) {
  var options = dom.find($select, 'option')
  var match = options.filter(($option) => optionValue($option) === value)[0]
  if (!match) {
    return false
  }
  // The others first, because a browser picks an option for itself when the chosen one is let go.
  options.forEach(($option) => {
    if ($option !== match) {
      dom.setAttribute($option, 'selected', null)
    }
  })
  dom.setAttribute(match, 'selected', '')
  return true
}

/**
 * The text of a node, as setText would write it.
 */
var getText = function ($node) {
  switch (dom.getTag($node)) {
    case 'INPUT':
      return dom.getAttribute($node, 'value') || ''
    case 'SELECT':
      var options = dom.find($node, 'option')
      var chosen = options.filter(($option) => dom.getAttribute($option, 'selected') !== undefined)[0] || options[0]
      return chosen ? optionValue(chosen) : ''
    default:
      return dom.getText($node)
  }
}

/**
 * Puts text into a node. In the case of an input that means its value, and in the case of a select
 * it means the option to choose.
 * @param {object} $node - a single dom node
 * @param {string|number} text - it is escaped
 * @param {function|null} warn
 * @param {string[]} path - the selectors that led to $node
 */
var setText = function ($node, text, warn, path) {
  var tag = dom.getTag($node)
  if (tag === 'INPUT') {
    dom.setAttribute($node, 'value', text)
    return
  }
  if (tag === 'SELECT') {
    var value = String(text)
    if (!choose($node, value) && warn && value !== '') {
      warn(path.concat('option with value ' + value))
    }
    return
  }
  var raw = rawText[tag]
  dom.setText($node, raw ? String(text).replace(raw[0], raw[1]) : text)
}

module.exports = { get: getText, set: setText }
