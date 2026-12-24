'use strict'

// given a regex or function updates the value.
module.exports = function (oldValue, newValue) {
  if (newValue && newValue.regex) {
    if (newValue.value === undefined) {
      return oldValue
    }
    // An attribute that isn't there has nothing to replace.
    return typeof oldValue === 'string' ? oldValue.replace(newValue.regex, newValue.value) : oldValue
  }
  return typeof newValue === 'function' ? newValue(oldValue) : newValue
}
