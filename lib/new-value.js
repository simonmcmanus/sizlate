'use strict'

// given a regex or function updates the value.
module.exports = function (oldValue, newValue) {

  if (newValue && newValue.regex && newValue.value !== undefined) {
    // an attribute that isn't there has nothing to replace.
    return typeof oldValue === 'string' ? oldValue.replace(newValue.regex, newValue.value) : oldValue
  } else if (typeof newValue === 'function') {
    return newValue(oldValue)
  }
  return newValue
}
