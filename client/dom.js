'use strict'

// The browser's version of server/dom.js.

exports.load = function (html) {
  var template = document.createElement('div')
  template.innerHTML = html.trim()
  return template
}

// what render gives back: the same type that it was given.
exports.output = function ($root, isString) {
  return isString ? $root.innerHTML : $root
}

// returns an array of single nodes.
exports.find = function ($node, selector) {
  return Array.from($node.querySelectorAll(selector))
}

exports.getMarkup = function ($node) {
  return $node.innerHTML
}

exports.setMarkup = function ($node, markup) {
  $node.innerHTML = markup
}

// textContent and not innerText, which turns new lines into <br> and depends on the styles of the page.
exports.getText = function ($node) {
  return $node.textContent
}

exports.setText = function ($node, text) {
  $node.textContent = text
}

exports.getAttribute = function ($node, attribute) {
  var value = $node.getAttribute(attribute)
  return value === null ? undefined : value
}

// null removes the attribute, and undefined leaves it alone.
exports.setAttribute = function ($node, attribute, value) {
  if (value === null) {
    $node.removeAttribute(attribute)
  } else if (value !== undefined) {
    $node.setAttribute(attribute, value)
  }
}

exports.addClass = function ($node, className) {
  if (className && typeof className === 'string') {
    className.split(/\s+/).filter(Boolean).forEach(function (name) {
      $node.classList.add(name)
    })
  }
}

exports.getTag = function ($node) {
  return $node.tagName.toUpperCase()
}

exports.clone = function ($node) {
  return $node.cloneNode(true)
}

exports.before = function ($node, $newNode) {
  $node.parentNode.insertBefore($newNode, $node)
}

exports.remove = function ($node) {
  $node.remove()
}
