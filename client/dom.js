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
exports.setAttribute = function ($node, attribute, value) {
  $node.setAttribute(attribute, value)
}

exports.getAttribute = function ($node, attribute) {
  return $node.getAttribute(attribute)
}

exports.addClass = function ($node, className) {
  $node.classList.add(className)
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

exports.getText = function ($node) {
  return $node.innerText
}

exports.setText = function ($node, value) {
  $node.innerText = value
  return $node
}

exports.query = function ($node, selector) {
  return $node.querySelector(selector)
}


exports.newValue = function ($node, selectors) {
  var newText = newValue(exports.getText($node), selectors)
  exports.setText($node, newText)
}
