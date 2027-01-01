'use strict'

var text = require('./text')
var updateNodeWithObject = require('./update-node-with-object')
var dom = require('../server/dom')

// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
var addsNothing = (values) =>
  values === undefined || values === null || values === false || values === '' ||
  (Array.isArray(values) && values.length === 0)

var isPlainObject = (value) => {
  var prototype = Object.getPrototypeOf(value)
  return prototype === null || Object.getPrototypeOf(prototype) === null
}

var cannotUse = (what, path) => {
  throw new TypeError('Sizlate: "' + path.join(' > ') + '" was given ' + what)
}

/**
 * Repeats the node once for each value, in the place where the node was.
 */
var updateWithArray = ($node, values, warn, path) => {
  values.forEach((value) => {
    var $newNode = dom.clone($node)
    dom.before($node, $newNode)
    updateWithValue($newNode, value, warn, path)
  })
  dom.remove($node)
}

/**
 * @param {object} $node - a single dom node
 * @param {string|boolean|number|object|array} values - eg { className: 'bacon', selectors: {...}}
 */
var updateWithValue = ($node, values, warn, path) => {
  if (values === null) {
    return
  }
  switch (typeof values) {
    case 'string':
    case 'number':
    case 'bigint':
      text.set($node, values, warn, path)
      break
    case 'boolean':
      if (values === false) {
        dom.remove($node)
      }
      break
    case 'object':
      if (Array.isArray(values)) {
        updateWithArray($node, values, warn, path)
        break
      }
      // A Date, a Map and the like have no keys to apply, so they would be quietly ignored.
      if (!isPlainObject(values) && Object.keys(values).length === 0) {
        cannotUse('a ' + values.constructor.name + '. Turn it into a string first.', path)
      }
      if (values.selectors) {
        updateNode($node, values.selectors, warn, path)
      }
      updateNodeWithObject($node, values, warn, path)
      break
    case 'function':
    case 'symbol':
      cannotUse('a ' + typeof values + '. To change what is there, use { innerText: fn }.', path)
  }
}

/**
 * @param {object} $node - dom node to look inside
 * @param {object} selectors - eg { a: 'hello', li: [{}, 'li']}
 * @param {function|null} warn - called with the path of a selector that matches nothing
 * @param {string[]} [path] - the selectors that led to $node
 */
var updateNode = ($node, selectors, warn, path) => {
  Object.entries(selectors).forEach(([selector, values]) => {
    var here = (path || []).concat(selector)
    var found = dom.find($node, selector)
    if (warn && found.length === 0 && !addsNothing(values)) {
      warn(here)
    }
    found.forEach(($item) => updateWithValue($item, values, warn, here))
  })
}

module.exports = updateNode
