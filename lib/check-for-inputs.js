'use strict'

var dom = require('../server/dom')
/**
 * In the case of input we should update the value and not just set the text.
 * @param  {Object} $node selector object
 * @param  {String} data  The value to be set. It is escaped.
 */
module.exports = function ($node, data) {
  if (dom.getTag($node) === 'INPUT') {
    dom.setAttribute($node, 'value', data)
  } else {
    dom.setText($node, data)
  }
  return $node
}
