'use strict'

// The browser's version of server/dom.js.

exports.load = function (html) {
  // The contents of a template element are inert: images aren't fetched and their handlers don't run.
  // It also keeps elements such as <tr>, which a div throws away.
  var template = document.createElement('template')
  template.innerHTML = html.trim()
  return template.content
}

// what render gives back: the same type that it was given.
exports.output = function ($root, isString) {
  if (!isString) {
    return $root
  }
  var template = document.createElement('template')
  template.content.appendChild($root)
  return template.innerHTML
}

// returns an array of single nodes.
exports.find = function ($node, selector) {
  // querySelectorAll doesn't take '> a' on its own, as cheerio does. Anything in quotes or brackets is skipped.
  var scoped = selector.replace(/"[^"]*"|'[^']*'|\((?:[^()]|\([^()]*\))*\)|(^|,)\s*(?=>)/g, function (match, start) {
    return start === undefined ? match : match + ':scope '
  })
  return Array.from($node.querySelectorAll(scoped))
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
  // As with an input, below.
  if ($node.tagName === 'TEXTAREA') {
    $node.value = text
  }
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
    // Once someone has typed into an input, its value attribute no longer changes what it shows.
    if (attribute === 'value' && $node.tagName === 'INPUT' && $node.type !== 'file') {
      $node.value = value
    }
    if (attribute === 'selected' && $node.tagName === 'OPTION') {
      $node.selected = true
    }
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
