function getDefaultExportFromCjs (x) {
	return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, 'default') ? x['default'] : x;
}

var sizlate$1 = {};

var dom = {};

var hasRequiredDom;

function requireDom () {
	if (hasRequiredDom) return dom;
	hasRequiredDom = 1;

	// The browser's version of server/dom.js.

	dom.load = function (html) {
	  // The contents of a template element are inert: images aren't fetched and their handlers don't run.
	  // It also keeps elements such as <tr>, which a div throws away.
	  var template = document.createElement('template');
	  template.innerHTML = html.trim();
	  return template.content
	};

	// what render gives back: the same type that it was given.
	dom.output = function ($root, isString) {
	  if (!isString) {
	    return $root
	  }
	  var template = document.createElement('template');
	  template.content.appendChild($root);
	  return template.innerHTML
	};

	// returns an array of single nodes.
	dom.find = function ($node, selector) {
	  // querySelectorAll doesn't take '> a' on its own, as cheerio does. Anything in quotes or brackets is skipped.
	  var scoped = selector.replace(/"[^"]*"|'[^']*'|\((?:[^()]|\([^()]*\))*\)|(^|,)\s*(?=>)/g, function (match, start) {
	    return start === undefined ? match : match + ':scope '
	  });
	  return Array.from($node.querySelectorAll(scoped))
	};

	dom.getMarkup = function ($node) {
	  return $node.innerHTML
	};

	dom.setMarkup = function ($node, markup) {
	  $node.innerHTML = markup;
	};

	// textContent and not innerText, which turns new lines into <br> and depends on the styles of the page.
	dom.getText = function ($node) {
	  return $node.textContent
	};

	dom.setText = function ($node, text) {
	  $node.textContent = text;
	  // As with an input, below.
	  if ($node.tagName === 'TEXTAREA') {
	    $node.value = text;
	  }
	};

	dom.getAttribute = function ($node, attribute) {
	  var value = $node.getAttribute(attribute);
	  return value === null ? undefined : value
	};

	// null removes the attribute, and undefined leaves it alone.
	dom.setAttribute = function ($node, attribute, value) {
	  if (value === null) {
	    $node.removeAttribute(attribute);
	  } else if (value !== undefined) {
	    $node.setAttribute(attribute, value);
	    // Once someone has typed into an input, its value attribute no longer changes what it shows.
	    if (attribute === 'value' && $node.tagName === 'INPUT' && $node.type !== 'file') {
	      $node.value = value;
	    }
	    if (attribute === 'selected' && $node.tagName === 'OPTION') {
	      $node.selected = true;
	    }
	  }
	};

	dom.addClass = function ($node, className) {
	  if (className && typeof className === 'string') {
	    className.split(/\s+/).filter(Boolean).forEach(function (name) {
	      $node.classList.add(name);
	    });
	  }
	};

	dom.getTag = function ($node) {
	  return $node.tagName.toUpperCase()
	};

	dom.clone = function ($node) {
	  return $node.cloneNode(true)
	};

	dom.before = function ($node, $newNode) {
	  $node.parentNode.insertBefore($newNode, $node);
	};

	dom.remove = function ($node) {
	  $node.remove();
	};
	return dom;
}

var text;
var hasRequiredText;

function requireText () {
	if (hasRequiredText) return text;
	hasRequiredText = 1;

	var dom = requireDom();

	// A browser doesn't decode entities inside these elements, so text can't be escaped in the usual
	// way. Break up anything that would end the element early instead.
	// noscript isn't here, as server/dom.js escapes it.
	var rawText = {
	  // \u003c means the same as < inside a string in JSON or JavaScript.
	  SCRIPT: [/<(?=\/?script)/gi, '\\u003c'],
	  STYLE: [/<(?=\/style)/gi, '\\3c '],
	  IFRAME: [/<(?=\/iframe)/gi, '&lt;'],
	  NOEMBED: [/<(?=\/noembed)/gi, '&lt;'],
	  NOFRAMES: [/<(?=\/noframes)/gi, '&lt;'],
	  XMP: [/<(?=\/xmp)/gi, '&lt;']
	};

	var optionValue = function ($option) {
	  var value = dom.getAttribute($option, 'value');
	  return value === undefined ? dom.getText($option).trim() : value
	};

	// Chooses the option with this value, and says whether there was one.
	var choose = function ($select, value) {
	  var options = dom.find($select, 'option');
	  var match = options.filter(($option) => optionValue($option) === value)[0];
	  if (!match) {
	    return false
	  }
	  // The others first, because a browser picks an option for itself when the chosen one is let go.
	  options.forEach(($option) => {
	    if ($option !== match) {
	      dom.setAttribute($option, 'selected', null);
	    }
	  });
	  dom.setAttribute(match, 'selected', '');
	  return true
	};

	/**
	 * The text of a node, as setText would write it.
	 */
	var getText = function ($node) {
	  switch (dom.getTag($node)) {
	    case 'INPUT':
	      return dom.getAttribute($node, 'value') || ''
	    case 'SELECT':
	      var options = dom.find($node, 'option');
	      var chosen = options.filter(($option) => dom.getAttribute($option, 'selected') !== undefined)[0] || options[0];
	      return chosen ? optionValue(chosen) : ''
	    default:
	      return dom.getText($node)
	  }
	};

	/**
	 * Puts text into a node. In the case of an input that means its value, and in the case of a select
	 * it means the option to choose.
	 * @param {object} $node - a single dom node
	 * @param {string|number} text - it is escaped
	 * @param {function|null} warn
	 * @param {string[]} path - the selectors that led to $node
	 */
	var setText = function ($node, text, warn, path) {
	  var tag = dom.getTag($node);
	  if (tag === 'INPUT') {
	    dom.setAttribute($node, 'value', text);
	    return
	  }
	  if (tag === 'SELECT') {
	    var value = String(text);
	    if (!choose($node, value) && warn && value !== '') {
	      warn(path.concat('option with value ' + value));
	    }
	    return
	  }
	  var raw = rawText[tag];
	  dom.setText($node, raw ? String(text).replace(raw[0], raw[1]) : text);
	};

	text = { get: getText, set: setText };
	return text;
}

var newValue;
var hasRequiredNewValue;

function requireNewValue () {
	if (hasRequiredNewValue) return newValue;
	hasRequiredNewValue = 1;

	// given a regex or function updates the value.
	newValue = function (oldValue, newValue) {
	  if (newValue && newValue.regex) {
	    if (newValue.value === undefined) {
	      return oldValue
	    }
	    // An attribute that isn't there has nothing to replace.
	    return typeof oldValue === 'string' ? oldValue.replace(newValue.regex, newValue.value) : oldValue
	  }
	  return typeof newValue === 'function' ? newValue(oldValue) : newValue
	};
	return newValue;
}

var checkWritable;
var hasRequiredCheckWritable;

function requireCheckWritable () {
	if (hasRequiredCheckWritable) return checkWritable;
	hasRequiredCheckWritable = 1;

	/**
	 * Stops '[object Object]' being written into a page, which is nearly always a missing 'selectors'.
	 * @param {*} value - what is about to be written
	 * @param {string} key - eg innerText, or the name of an attribute
	 * @param {string[]} path - the selectors that led here
	 */
	checkWritable = function (value, key, path) {
	  if (value && typeof value === 'object' && /^\[object \w+\]$/.test(String(value))) {
	    throw new TypeError('Sizlate: "' + path.join(' > ') + '" was given an object for "' + key +
	      '". To fill in elements inside it, put them under "selectors".')
	  }
	};
	return checkWritable;
}

var updateNodeWithObject;
var hasRequiredUpdateNodeWithObject;

function requireUpdateNodeWithObject () {
	if (hasRequiredUpdateNodeWithObject) return updateNodeWithObject;
	hasRequiredUpdateNodeWithObject = 1;

	var newValue = requireNewValue();
	var text = requireText();
	var checkWritable = requireCheckWritable();
	var dom = requireDom();

	var isGiven = function (value) {
	  return value !== undefined && value !== null
	};

	/**
	 * Given the data part of a selector object, update the dom node.
	 * @param {object} $node - a single dom node
	 * @param {object} obj - eg { className: 'bacon', href: '/', innerText: 'hello' }
	 * @param {function|null} warn
	 * @param {string[]} path - the selectors that led to $node
	 */
	updateNodeWithObject = function ($node, obj, warn, path) {
	  var checked = (result, key) => {
	    checkWritable(result, key, path);
	    return result
	  };
	  Object.keys(obj).forEach(function (key) {
	    var value = obj[key];
	    if (key === 'selectors' || value === undefined) {
	      return
	    }
	    switch (key) {
	      case 'className':
	        dom.addClass($node, checked(newValue(dom.getAttribute($node, 'class'), value), key));
	        break
	      case 'innerHTML':
	        var markup = checked(newValue(dom.getMarkup($node), value), key);
	        if (isGiven(markup)) {
	          dom.setMarkup($node, markup);
	        }
	        break
	      case 'innerText':
	        var words = checked(newValue(text.get($node), value), key);
	        if (isGiven(words)) {
	          text.set($node, words, warn, path);
	        }
	        break
	      default:
	        dom.setAttribute($node, key, checked(newValue(dom.getAttribute($node, key), value), key));
	    }
	  });
	  return $node
	};
	return updateNodeWithObject;
}

var updateNode_1;
var hasRequiredUpdateNode;

function requireUpdateNode () {
	if (hasRequiredUpdateNode) return updateNode_1;
	hasRequiredUpdateNode = 1;

	var text = requireText();
	var updateNodeWithObject = requireUpdateNodeWithObject();
	var dom = requireDom();

	// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
	var addsNothing = (values) =>
	  values === undefined || values === null || values === false || values === '' ||
	  (Array.isArray(values) && values.length === 0);

	var isPlainObject = (value) => {
	  var prototype = Object.getPrototypeOf(value);
	  return prototype === null || Object.getPrototypeOf(prototype) === null
	};

	var cannotUse = (what, path) => {
	  throw new TypeError('Sizlate: "' + path.join(' > ') + '" was given ' + what)
	};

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
	    case 'number':
	    case 'bigint':
	      text.set($node, values, warn, path);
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
	      // A Date, a Map and the like have no keys to apply, so they would be quietly ignored.
	      if (!isPlainObject(values) && Object.keys(values).length === 0) {
	        cannotUse('a ' + values.constructor.name + '. Turn it into a string first.', path);
	      }
	      if (values.selectors) {
	        updateNode($node, values.selectors, warn, path);
	      }
	      updateNodeWithObject($node, values, warn, path);
	      break
	    case 'function':
	    case 'symbol':
	      cannotUse('a ' + typeof values + '. To change what is there, use { innerText: fn }.', path);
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

	updateNode_1 = updateNode;
	return updateNode_1;
}

var warn;
var hasRequiredWarn;

function requireWarn () {
	if (hasRequiredWarn) return warn;
	hasRequiredWarn = 1;

	/**
	 * Builds the function called when a selector matches nothing.
	 * Each path is reported once per render, so a missing class in a list of 200 items gives one warning.
	 * @param {boolean|function} warn - true for console.warn, or a function given (message, path)
	 */
	warn = function (warn) {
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
	return warn;
}

var doRender;
var hasRequiredDoRender;

function requireDoRender () {
	if (hasRequiredDoRender) return doRender;
	hasRequiredDoRender = 1;

	var dom = requireDom();
	var updateNode = requireUpdateNode();
	var createWarner = requireWarn();

	/**
	 * @param {string|object} source - html, or a dom node
	 * @param {object|object[]} selectors - eg { a: 'hello', li: [{}, 'li'] }
	 * @param {object} [options] - { warn: true | function }
	 */
	doRender = function (source, selectors, options) {
	  if (!selectors) {
	    return source
	  }

	  var isString = typeof source === 'string';
	  var $root = isString ? dom.load(source) : source; // otherwise its already a dom obj
	  var warn = createWarner(options && options.warn)

	  ;[].concat(selectors).forEach(function (set) {
	    updateNode($root, set, warn);
	  });

	  return dom.output($root, isString)
	};
	return doRender;
}

var classifyKeys$1;
var hasRequiredClassifyKeys;

function requireClassifyKeys () {
	if (hasRequiredClassifyKeys) return classifyKeys$1;
	hasRequiredClassifyKeys = 1;

	/**
	 * Turns the keys of plain data into class selectors: { name: 'Ann' } becomes { '.name': 'Ann' }
	 * @param {object|object[]} data
	 * @param {object} [options] - { classifyKeys: false } gives the data back as it was
	 */
	classifyKeys$1 = function (data, options) {
	  if (!data || (options && !options.classifyKeys)) {
	    return data
	  }
	  var classify = function (item) {
	    var classified = {};
	    Object.keys(item || {}).forEach(function (key) {
	      classified['.' + key] = item[key];
	    });
	    return classified
	  };
	  return Array.isArray(data) ? data.map(classify) : classify(data)
	};
	return classifyKeys$1;
}

var hasRequiredSizlate;

function requireSizlate () {
	if (hasRequiredSizlate) return sizlate$1;
	hasRequiredSizlate = 1;
	sizlate$1.render = requireDoRender();
	sizlate$1.classifyKeys = requireClassifyKeys();
	return sizlate$1;
}

var sizlateExports = requireSizlate();
var sizlate = /*@__PURE__*/getDefaultExportFromCjs(sizlateExports);

// Where the browser files are built from. It gives render and classifyKeys their own names to import.
const render = sizlate.render;
const classifyKeys = sizlate.classifyKeys;

export { classifyKeys, sizlate as default, render };
