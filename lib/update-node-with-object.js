'use strict'

var newValue = require('./new-value')
var text = require('./text')
var checkWritable = require('./check-writable')
var dom = require('../server/dom')

var isGiven = function (value) {
  return value !== undefined && value !== null
}

/**
 * Given the data part of a selector object, update the dom node.
 * @param {object} $node - a single dom node
 * @param {object} obj - eg { className: 'bacon', href: '/', innerText: 'hello' }
 * @param {function|null} warn
 * @param {string[]} path - the selectors that led to $node
 */
module.exports = function ($node, obj, warn, path) {
  var checked = (result, key) => {
    checkWritable(result, key, path)
    return result
  }
  Object.keys(obj).forEach(function (key) {
    var value = obj[key]
    if (key === 'selectors' || value === undefined) {
      return
    }
    switch (key) {
      case 'className':
        dom.addClass($node, checked(newValue(dom.getAttribute($node, 'class'), value), key))
        break
      case 'innerHTML':
        var markup = checked(newValue(dom.getMarkup($node), value), key)
        if (isGiven(markup)) {
          dom.setMarkup($node, markup)
        }
        break
      case 'innerText':
        var words = checked(newValue(text.get($node), value), key)
        if (isGiven(words)) {
          text.set($node, words, warn, path)
        }
        break
      default:
        dom.setAttribute($node, key, checked(newValue(dom.getAttribute($node, key), value), key))
    }
  })
  return $node
}
