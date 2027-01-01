import sizlate from '../sizlate.js'

describe('When given a value that has no sensible way to be written', function () {
  var render = (selectors) => () => sizlate.render('<ul><li><a></a></li></ul>', selectors)

  it('an object without selectors throws, naming the selector and the key', function () {
    expect(render({ li: { a: { href: '/' } } })).toThrowError(/"li".*"a".*selectors/)
  })

  it('an object as text or HTML throws', function () {
    expect(render({ a: { innerText: {} } })).toThrowError(/innerText/)
    expect(render({ a: { innerHTML: { value: 'x' } } })).toThrowError(/innerHTML/)
  })

  it('a date throws', function () {
    expect(render({ a: new Date() })).toThrowError(/"a"/)
  })

  it('a function in place of a value throws', function () {
    expect(render({ a: () => 'x' })).toThrowError(/innerText/)
  })

  it('an object that writes itself as text is still allowed in an attribute', function () {
    var href = { toString: () => '/about' }
    expect(sizlate.render('<a></a>', { a: { href } })).toEqual('<a href="/about"></a>')
  })
})
