function createCommonjsModule(fn, module) {
	return module = { exports: {} }, fn(module, module.exports), module.exports;
}

// given a regex or function updates the value.
var newValue = function (oldValue, newValue) {

  if (newValue && newValue.regex && newValue.value !== undefined) {
    // an attribute that isn't there has nothing to replace.
    return typeof oldValue === 'string' ? oldValue.replace(newValue.regex, newValue.value) : oldValue
  } else if (typeof newValue === 'function') {
    return newValue(oldValue)
  }
  return newValue
};

var dom = createCommonjsModule(function (module, exports) {



exports.load = function (html) {
  var template = document.createElement('div');
  template.innerHTML = html.trim();
  return template
};

exports.init = function (str) {
  return str
};

exports.find = function ($domNode, selector) {
  return $domNode.querySelectorAll(selector)
};

// only available in the browser
exports.getMarkup = function ($page) {
  var container = document.createElement('div');
  container.appendChild($page.cloneNode(true));
  return container.innerHTML
};

exports.setMarkup = function ($node, markup) {
  $node.innerHTML = markup;
};

exports.get = function (item) {
  return item
};

exports.getHTML = function ($node) {
  return $node.innerHTML
};

// null removes the attribute, and undefined leaves it alone, as cheerio does.
exports.setAttribute = function ($node, attribute, value) {
  if (value === null) {
    $node.removeAttribute(attribute);
  } else if (value !== undefined) {
    $node.setAttribute(attribute, value);
  }
};

exports.getAttribute = function ($node, attribute) {
  var value = $node.getAttribute(attribute);
  return value === null ? undefined : value
};

exports.addClass = function ($node, className) {
  if (typeof className !== 'string') return
  className.split(/\s+/).filter(Boolean).forEach(function (name) {
    $node.classList.add(name);
  });
};

exports.clone = function ($node) {
  return $node.cloneNode(true)
};

exports.append = function ($parent, $node) {
  return $parent.appendChild($node)
};

exports.before = function ($node, $newNode) {
  return $node.parentNode.insertBefore($newNode, $node)
};

exports.parent = function ($node) {
  return $node.parentNode
};

exports.getTag = function ($node) {
  return $node.tagName.toUpperCase()
};

// textContent and not innerText, which turns new lines into <br> and depends on the styles of the page.
exports.getText = function ($node) {
  return $node.textContent
};

exports.setText = function ($node, value) {
  $node.textContent = value;
  return $node
};

exports.query = function ($node, selector) {
  return $node.querySelector(selector)
};


exports.newValue = function ($node, selectors) {
  var newText = newValue(exports.getText($node), selectors);
  if (newText !== undefined && newText !== null) exports.setText($node, newText);
};
});
dom.load;
dom.init;
dom.find;
dom.getMarkup;
dom.setMarkup;
dom.get;
dom.getHTML;
dom.setAttribute;
dom.getAttribute;
dom.addClass;
dom.clone;
dom.append;
dom.before;
dom.parent;
dom.getTag;
dom.getText;
dom.setText;
dom.query;
dom.newValue;

/**
 * In the case of input we should update the value and not just set the text.
 * @param  {Object} $node selector object
 * @param  {String} data  The value to be set. It is escaped.
 */
var checkForInputs = function ($node, data) {
  if (dom.getTag($node) === 'INPUT') {
    dom.setAttribute($node, 'value', data);
  } else {
    dom.setText($node, String(data));
  }
  return $node
};

/**
 * Given the data part of a selector object, update the dom node. 
 * @param {*} $node 
 * @param {*} obj 
 * @returns 
 */
var updateNodeWithObject = function ($node, obj) {
  // Iterate over the actions to be applied to the dom node.
  for (var key in obj) {
    var isContent = key === 'innerHTML' || key === 'innerText';
    // null removes an attribute, but leaves content alone.
    if (obj[key] === undefined || (isContent && obj[key] === null)) continue
    switch (key) {
      case 'className':
        dom.addClass($node, newValue(dom.getAttribute($node, 'class'), obj[key]));
        break
      case 'innerHTML' :
        // if we need to apply something the each value we need to iterate over each dom node.
        if (obj[key] && obj[key].regex || typeof obj[key] === 'function') {
          var newHTML = newValue(dom.getHTML($node), obj[key]);
          if (newHTML !== undefined && newHTML !== null) dom.setMarkup($node, newHTML);
        } else {
          dom.setMarkup($node, obj[key]);
        }
        break
      case 'innerText':

        // if we need to apply something the each value we need to iterate over each dom node.
        if (obj[key] && obj[key].regex || typeof obj[key] === 'function') {
          dom.newValue($node, obj[key]);
        } else {
          dom.setText($node, String(obj[key]));
        }
        break

      default:
        if (obj[key] && obj[key].regex || typeof obj[key] === 'function') {          
          var newText = newValue(dom.getAttribute($node, key), obj[key]);
          dom.setAttribute($node, key, newText);
        } else {
          dom.setAttribute($node, key, obj[key]);
        }
    }
  }
  return $node
};

// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
var addsNothing = (values) =>
    values === undefined || values === null || values === false || values === '' ||
    (Array.isArray(values) && values.length === 0);

/**
 * @param {*} $node - dom node
 * @param {object} values  - eg { className: 'bacon', selectors: {...}}
 */
var handleObject = ($node, values, warn, path) => {
    // values belongs to the caller, so take a copy without the selectors.
    const { selectors, ...rest } = values;
    if(selectors) {
        _loadSelectors($node, selectors, warn, path);
    }
    return updateNodeWithObject($node, rest)
};

/**
 * 
 * @param {object} $node - dom node
 * @param {string|boolean|number|object|array} values - eg { className: 'bacon', selectors: {...}}
 */
var _byDataType = ($node, values, warn, path) => {
    if(values === null) {
        return $node
    }
    switch (typeof values) {
        case 'string':
        case 'number':
            checkForInputs($node, values);
        break
        case 'boolean':
            if (values === false) {
                return $node.remove()
            }
        break
        case 'object': 
            if (values && values.length == 0) {
               $node.remove();
             
         } else if(values && values.length > 0) {
                values.forEach((value) => {
                    const $newNode = dom.clone($node);    
                    dom.before($node, $newNode);
                    _byDataType($newNode, value, warn, path);
                });
                $node.remove();
            }else {
                 handleObject($node, values, warn, path);
            }
        break
    }
};

/**
 * 
 * @param {object} $node  - dom node
 * @param {*} selectors - eg { a: 'hello', li: [{}, 'li']}
 * @param {function|null} warn - called with the path of a selector that matches nothing
 * @param {string[]} path - the selectors that led to $node
 */
var _loadSelectors = ($node, selectors, warn, path) => {
    Object.entries(selectors).forEach(([selector, values]) => {
        var here = path.concat(selector);
        var $found = dom.find($node, selector);
        if (warn && $found.length === 0 && !addsNothing(values)) {
            warn(here);
        }
        $found.forEach(($item) => {
            _byDataType($item, values, warn, here);
        });
    });
 };

 var updateNode =   _loadSelectors;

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

var doRender = function (str, selectors, options) {

  if (!selectors) {
    return str
  }

  selectors = (typeof selectors[0] === 'undefined') ? [selectors] : selectors; // make sure we have an array.
  var selectorCount = selectors.length;
  selectors = selectors.slice().reverse(); // a copy, as the array belongs to the caller
  var $root;
  var sourceType = null; // so we can out the same thing we got in.
  if (typeof str === 'string') {
    $root = dom.load(str);
    sourceType = 'string';
  } else {
    $root = str; // its already a dom obj
    sourceType = 'dom';
  }


  var warn$1 = warn(options && options.warn);
  while (selectorCount--) {
    updateNode($root, selectors[selectorCount], warn$1, []);
  }

  if (dom.getMarkup) { // browserside
    if (sourceType === 'string') {
      return $root.innerHTML
    } else if (sourceType === 'dom') {
      return $root
    }
  } else {
    return $root.html()
  }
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
