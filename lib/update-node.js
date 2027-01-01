var checkForInputs = require('./check-for-inputs')
var updateNodeWithObject = require('./update-node-with-object')
var dom = require('../server/dom')


// Values that ask for nothing to be added, so it doesn't matter if there is nowhere to put them.
var addsNothing = (values) =>
    values === undefined || values === null || values === false || values === '' ||
    (Array.isArray(values) && values.length === 0)

/**
 * @param {*} $node - dom node
 * @param {object} values  - eg { className: 'bacon', selectors: {...}}
 */
var handleObject = ($node, values, warn, path) => {
    // values belongs to the caller, so take a copy without the selectors.
    const { selectors, ...rest } = values
    if(selectors) {
        _loadSelectors($node, selectors, warn, path)
    }
    return updateNodeWithObject($node, rest)
}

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
            if (values !== '') {
                checkForInputs($node, values)
            }
        break
        case 'number':
            checkForInputs($node, values)
        break
        case 'boolean':
            if (values === false) {
                return $node.remove()
            }
        break
        case 'object': 
            if (values && values.length == 0) {
               $node.remove()
             
         } else if(values && values.length > 0) {
                values.forEach((value) => {
                    const $newNode = dom.clone($node)    
                    dom.before($node, $newNode)
                    _byDataType($newNode, value, warn, path)
                })
                $node.remove()
            }else {
                 handleObject($node, values, warn, path)
            }
        break
    }
}

/**
 * 
 * @param {object} $node  - dom node
 * @param {*} selectors - eg { a: 'hello', li: [{}, 'li']}
 * @param {function|null} warn - called with the path of a selector that matches nothing
 * @param {string[]} path - the selectors that led to $node
 */
var _loadSelectors = ($node, selectors, warn, path) => {
    Object.entries(selectors).forEach(([selector, values]) => {
        var here = path.concat(selector)
        var $found = dom.find($node, selector)
        if (warn && $found.length === 0 && !addsNothing(values)) {
            warn(here)
        }
        $found.forEach(($item) => {
            _byDataType($item, values, warn, here)
        })
    })
 }

 module.exports =   _loadSelectors
