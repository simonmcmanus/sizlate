'use strict'

/**
 * Builds the function called when a selector matches nothing.
 * Each path is reported once per render, so a missing class in a list of 200 items gives one warning.
 * @param {boolean|function} warn - true for console.warn, or a function given (message, path)
 */
module.exports = function (warn) {
  if (!warn) {
    return null
  }
  var report = typeof warn === 'function' ? warn : function (message) { console.warn(message) }
  var seen = {}

  return function (path) {
    var key = path.join(' > ')
    if (seen[key]) {
      return
    }
    seen[key] = true
    report('Sizlate: nothing matches "' + key + '"', path)
  }
}
