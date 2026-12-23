// The browser's version of server/dom.js.

var load = function (html) {
  var template = document.createElement('div');
  template.innerHTML = html.trim();
  return template
};

// what render gives back: the same type that it was given.
var output = function ($root, isString) {
  return isString ? $root.innerHTML : $root
};

// returns an array of single nodes.
var find = function ($node, selector) {
  return Array.from($node.querySelectorAll(selector))
};

var getMarkup = function ($node) {
  return $node.innerHTML
};

var setMarkup = function ($node, markup) {
  $node.innerHTML = markup;
};

// textContent and not innerText, which turns new lines into <br> and depends on the styles of the page.
var getText = function ($node) {
  return $node.textContent
};

var setText = function ($node, text) {
  $node.textContent = text;
};

var getAttribute = function ($node, attribute) {
  var value = $node.getAttribute(attribute);
  return value === null ? undefined : value
};

// null removes the attribute, and undefined leaves it alone.
var setAttribute = function ($node, attribute, value) {
  if (value === null) {
    $node.removeAttribute(attribute);
  } else if (value !== undefined) {
    $node.setAttribute(attribute, value);
  }
};

var addClass = function ($node, className) {
  if (className && typeof className === 'string') {
    className.split(/\s+/).filter(Boolean).forEach(function (name) {
      $node.classList.add(name);
    });
  }
};

var getTag = function ($node) {
  return $node.tagName.toUpperCase()
};

var clone = function ($node) {
  return $node.cloneNode(true)
};

var before = function ($node, $newNode) {
  $node.parentNode.insertBefore($newNode, $node);
};

var remove = function ($node) {
  $node.remove();
};

var dom = {
	load: load,
	output: output,
	find: find,
	getMarkup: getMarkup,
	setMarkup: setMarkup,
	getText: getText,
	setText: setText,
	getAttribute: getAttribute,
	setAttribute: setAttribute,
	addClass: addClass,
	getTag: getTag,
	clone: clone,
	before: before,
	remove: remove
};

/**
 * In the case of input we should update the value and not just set the innerHTML property.
 * @param  {Object} $node selector object
 * @param  {String} data  The value to be set on the html.
 */
var checkForInputs = function ($node, data) {
  if (dom.getTag($node) === 'INPUT') {
    dom.setAttribute($node, 'value', data);
  } else {
    dom.setMarkup($node, data);
  }
  return $node
};

// given a regex or function updates the value.
var newValue = function (oldValue, newValue) {
  if (newValue && newValue.regex && newValue.value !== undefined) {
    // An attribute that isn't there has nothing to replace.
    return typeof oldValue === 'string' ? oldValue.replace(newValue.regex, newValue.value) : oldValue
  }
  return typeof newValue === 'function' ? newValue(oldValue) : newValue
};

var isGiven = function (value) {
  return value !== undefined && value !== null
};

/**
 * Given the data part of a selector object, update the dom node.
 * @param {object} $node - a single dom node
 * @param {object} obj - eg { className: 'bacon', href: '/', innerText: 'hello' }
 */
var updateNodeWithObject = function ($node, obj) {
  Object.keys(obj).forEach(function (key) {
    var value = obj[key];
    if (key === 'selectors' || value === undefined) {
      return
    }
    switch (key) {
      case 'className':
        dom.addClass($node, newValue(dom.getAttribute($node, 'class'), value));
        break
      case 'innerHTML':
        var markup = newValue(dom.getMarkup($node), value);
        if (isGiven(markup)) {
          dom.setMarkup($node, markup);
        }
        break
      case 'innerText':
        var text = newValue(dom.getText($node), value);
        if (isGiven(text)) {
          dom.setText($node, text);
        }
        break
      default:
        dom.setAttribute($node, key, newValue(dom.getAttribute($node, key), value));
    }
  });
  return $node
};

// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
var addsNothing = (values) =>
  values === undefined || values === null || values === false || values === '' ||
  (Array.isArray(values) && values.length === 0);

/**
 * Repeats the node once for each value, in the place where the node was.
 */
var updateWithArray = ($node, values, warn, path) => {
  values.forEach((value) => {
    var $newNode = dom.clone($node);
    dom.before($node, $newNode);
    updateWithValue($newNode, value, warn, path);
  });
  dom.remove($node);
};

/**
 * @param {object} $node - a single dom node
 * @param {string|boolean|number|object|array} values - eg { className: 'bacon', selectors: {...}}
 */
var updateWithValue = ($node, values, warn, path) => {
  if (values === null) {
    return
  }
  switch (typeof values) {
    case 'string':
      if (values !== '') {
        checkForInputs($node, values);
      }
      break
    case 'number':
      checkForInputs($node, values);
      break
    case 'boolean':
      if (values === false) {
        dom.remove($node);
      }
      break
    case 'object':
      if (Array.isArray(values)) {
        updateWithArray($node, values, warn, path);
        break
      }
      if (values.selectors) {
        updateNode($node, values.selectors, warn, path);
      }
      updateNodeWithObject($node, values);
      break
  }
};

/**
 * @param {object} $node - dom node to look inside
 * @param {object} selectors - eg { a: 'hello', li: [{}, 'li']}
 * @param {function|null} warn - called with the path of a selector that matches nothing
 * @param {string[]} [path] - the selectors that led to $node
 */
var updateNode = ($node, selectors, warn, path) => {
  Object.entries(selectors).forEach(([selector, values]) => {
    var here = (path || []).concat(selector);
    var found = dom.find($node, selector);
    if (warn && found.length === 0 && !addsNothing(values)) {
      warn(here);
    }
    found.forEach(($item) => updateWithValue($item, values, warn, here));
  });
};

var updateNode_1 = updateNode;

/**
 * Builds the function called when a selector matches nothing.
 * Each path is reported once per render, so a missing class in a list of 200 items gives one warning.
 * @param {boolean|function} warn - true for console.warn, or a function given (message, path)
 */
var warn = function (warn) {
  if (!warn) {
    return null
  }
  var report = typeof warn === 'function' ? warn : function (message) { console.warn(message); };
  var seen = {};

  return function (path) {
    var key = path.join(' > ');
    if (seen[key]) {
      return
    }
    seen[key] = true;
    report('Sizlate: nothing matches "' + key + '"', path);
  }
};

/**
 * @param {string|object} source - html, or a dom node
 * @param {object|object[]} selectors - eg { a: 'hello', li: [{}, 'li'] }
 * @param {object} [options] - { warn: true | function }
 */
var doRender = function (source, selectors, options) {
  if (!selectors) {
    return source
  }

  var isString = typeof source === 'string';
  var $root = isString ? dom.load(source) : source; // otherwise its already a dom obj
  var warn$1 = warn(options && options.warn)

  ;[].concat(selectors).forEach(function (set) {
    updateNode_1($root, set, warn$1);
  });

  return dom.output($root, isString)
};

/**
 * Turns the keys of plain data into class selectors: { name: 'Ann' } becomes { '.name': 'Ann' }
 * @param {object|object[]} data
 * @param {object} [options] - { classifyKeys: false } gives the data back as it was
 */
var classifyKeys$1 = function (data, options) {
  if (!data || (options && !options.classifyKeys)) {
    return data
  }
  var classify = function (item) {
    var classified = {};
    Object.keys(item).forEach(function (key) {
      classified['.' + key] = item[key];
    });
    return classified
  };
  return Array.isArray(data) ? data.map(classify) : classify(data)
};

var render = doRender;
var classifyKeys = classifyKeys$1;

var sizlate = {
	render: render,
	classifyKeys: classifyKeys
};

export { classifyKeys, sizlate as default, render };
