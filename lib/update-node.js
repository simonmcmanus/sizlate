'use strict'

var checkForInputs = require('./check-for-inputs')
var updateNodeWithObject = require('./update-node-with-object')
var dom = require('../server/dom')

// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
var addsNothing = (values) =>
  values === undefined || values === null || values === false || values === '' ||
  (Array.isArray(values) && values.length === 0)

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
      if (values !== '') {
        checkForInputs($node, values)
      }
      break
    case 'number':
      checkForInputs($node, values)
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
      if (values.selectors) {
        updateNode($node, values.selectors, warn, path)
      }
      updateNodeWithObject($node, values)
      break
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
