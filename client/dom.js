'use strict'

var newValue = require('../lib/new-value')

exports.load = function (html) {
  var template = document.createElement('div')
  template.innerHTML = html.trim()
  return template
}

exports.init = function (str) {
  return str
}

exports.find = function ($domNode, selector) {
  return $domNode.querySelectorAll(selector)
}

// only available in the browser
exports.getMarkup = function ($page) {
  var container = document.createElement('div')
  container.appendChild($page.cloneNode(true))
  return container.innerHTML
}

exports.setMarkup = function ($node, markup) {
  $node.innerHTML = markup
}

exports.get = function (item) {
  return item
}

exports.getHTML = function ($node) {
  return $node.innerHTML
}

// null removes the attribute, and undefined leaves it alone, as cheerio does.
exports.setAttribute = function ($node, attribute, value) {
  if (value === null) {
    $node.removeAttribute(attribute)
  } else if (value !== undefined) {
    $node.setAttribute(attribute, value)
  }
}

exports.getAttribute = function ($node, attribute) {
  var value = $node.getAttribute(attribute)
  return value === null ? undefined : value
}

exports.addClass = function ($node, className) {
  if (typeof className !== 'string') return
  className.split(/\s+/).filter(Boolean).forEach(function (name) {
    $node.classList.add(name)
  })
}

exports.clone = function ($node) {
  return $node.cloneNode(true)
}

exports.append = function ($parent, $node) {
  return $parent.appendChild($node)
}

exports.before = function ($node, $newNode) {
  return $node.parentNode.insertBefore($newNode, $node)
}

exports.parent = function ($node) {
  return $node.parentNode
}

exports.getTag = function ($node) {
  return $node.tagName.toUpperCase()
}

// textContent and not innerText, which turns new lines into <br> and depends on the styles of the page.
exports.getText = function ($node) {
  return $node.textContent
}

exports.setText = function ($node, value) {
  $node.textContent = value
  return $node
}

exports.query = function ($node, selector) {
  return $node.querySelector(selector)
}


exports.newValue = function ($node, selectors) {
  var newText = newValue(exports.getText($node), selectors)
  if (newText !== undefined && newText !== null) exports.setText($node, newText)
}
