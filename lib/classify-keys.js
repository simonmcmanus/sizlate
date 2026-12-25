'use strict'

/**
 * Turns the keys of plain data into class selectors: { name: 'Ann' } becomes { '.name': 'Ann' }
 * @param {object|object[]} data
 * @param {object} [options] - { classifyKeys: false } gives the data back as it was
 */
module.exports = function (data, options) {
  if (!data || (options && !options.classifyKeys)) {
    return data
  }
  var classify = function (item) {
    var classified = {}
    Object.keys(item || {}).forEach(function (key) {
      classified['.' + key] = item[key]
    })
    return classified
  }
  return Array.isArray(data) ? data.map(classify) : classify(data)
}
