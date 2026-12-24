'use strict'

var newValue = require('./new-value')
var setText = require('./set-text')
var dom = require('../server/dom')

var isGiven = function (value) {
  return value !== undefined && value !== null
}

/**
 * Given the data part of a selector object, update the dom node.
 * @param {object} $node - a single dom node
 * @param {object} obj - eg { className: 'bacon', href: '/', innerText: 'hello' }
 */
module.exports = function ($node, obj) {
  Object.keys(obj).forEach(function (key) {
    var value = obj[key]
    if (key === 'selectors' || value === undefined) {
      return
    }
    switch (key) {
      case 'className':
        dom.addClass($node, newValue(dom.getAttribute($node, 'class'), value))
        break
      case 'innerHTML':
        var markup = newValue(dom.getMarkup($node), value)
        if (isGiven(markup)) {
          dom.setMarkup($node, markup)
        }
        break
      case 'innerText':
        var old = dom.getTag($node) === 'INPUT' ? dom.getAttribute($node, 'value') || '' : dom.getText($node)
        var text = newValue(old, value)
        if (isGiven(text)) {
          setText($node, text)
        }
        break
      default:
        dom.setAttribute($node, key, newValue(dom.getAttribute($node, key), value))
    }
  })
  return $node
}
