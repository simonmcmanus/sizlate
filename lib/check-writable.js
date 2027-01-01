'use strict'

/**
 * Stops '[object Object]' being written into a page, which is nearly always a missing 'selectors'.
 * @param {*} value - what is about to be written
 * @param {string} key - eg innerText, or the name of an attribute
 * @param {string[]} path - the selectors that led here
 */
module.exports = function (value, key, path) {
  if (value && typeof value === 'object' && /^\[object \w+\]$/.test(String(value))) {
    throw new TypeError('Sizlate: "' + path.join(' > ') + '" was given an object for "' + key +
      '". To fill in elements inside it, put them under "selectors".')
  }
}
