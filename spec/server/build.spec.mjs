import * as built from '../../sizlate-module.mjs'
import * as minified from '../../sizlate-module-min.mjs'

describe('The browser files', function () {
  Object.entries({ 'sizlate-module.mjs': built, 'sizlate-module-min.mjs': minified }).forEach(([file, module]) => {
    it(file + ' exports render and classifyKeys, by name and by default', function () {
      expect(typeof module.render).toEqual('function')
      expect(typeof module.classifyKeys).toEqual('function')
      expect(module.default.render).toBe(module.render)
      expect(module.default.classifyKeys).toBe(module.classifyKeys)
    })
  })
})
