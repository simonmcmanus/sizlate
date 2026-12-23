import sizlate from '../sizlate.js'

describe('Given the warn option', function () {
  var paths
  var warn = function (message, path) { paths.push(path) }

  beforeEach(function () {
    paths = []
  })

  it('should report a selector that matches nothing', function () {
    var messages = []
    sizlate.render('<p></p>', { p: 'hi', '.gone': 'hi' }, { warn: function (message) { messages.push(message) } })
    expect(messages).toEqual(['Sizlate: nothing matches ".gone"'])
  })

  it('should report a nested selector once, with the way to it', function () {
    var item = { selectors: { '.gone': 'hi' } }
    sizlate.render('<ul><li></li></ul>', { ul: { selectors: { li: [item, item] } } }, { warn: warn })
    expect(paths).toEqual([['ul', 'li', '.gone']])
  })

  it('should say nothing when there was nothing to add', function () {
    sizlate.render('<p></p>', { '.a': false, '.b': null, '.c': undefined, '.d': '', '.e': [] }, { warn: warn })
    expect(paths).toEqual([])
  })

  it('should use the console when it is true', function () {
    spyOn(console, 'warn')
    sizlate.render('<p></p>', { '.gone': 'hi' }, { warn: true })
    expect(console.warn).toHaveBeenCalledOnceWith('Sizlate: nothing matches ".gone"')
  })

  it('should be off unless asked for', function () {
    spyOn(console, 'warn')
    sizlate.render('<p></p>', { '.gone': 'hi' })
    expect(console.warn).not.toHaveBeenCalled()
  })
})
