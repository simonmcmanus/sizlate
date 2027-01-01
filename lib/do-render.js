'use strict'

var dom = require('../server/dom')
var updateNode = require('./update-node')
var createWarner = require('./warn')

/**
 * @param {string|object} source - html, or a dom node
 * @param {object|object[]} selectors - eg { a: 'hello', li: [{}, 'li'] }
 * @param {object} [options] - { warn: true | function }
 */
module.exports = function (source, selectors, options) {
  if (!selectors) {
    return source
  }

  var isString = typeof source === 'string'
  var $root = isString ? dom.load(source) : source // otherwise its already a dom obj
  var warn = createWarner(options && options.warn)

  ;[].concat(selectors).forEach(function (set) {
    updateNode($root, set, warn)
  })

  return dom.output($root, isString)
}
