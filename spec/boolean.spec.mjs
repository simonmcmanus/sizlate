import sizlate from  '../sizlate.js'


describe('When a false value', function () {
  it('it should remove the node', function () {
    var html = '<div><h1></h1></div>'
    var selectors = {
      'h1': false
    }

    var out = sizlate.render(html, selectors)
    var expected = '<div></div>'
    expect(out).toEqual(expected)
  })
})

describe('When an array holds false', function () {
  it('it should leave that item out', function () {
    var out = sizlate.render('<ul><li></li></ul>', { 'li': ['a', false, 'b'] })
    expect(out).toEqual('<ul><li>a</li><li>b</li></ul>')
  })

  it('it should keep the parent when nothing is left', function () {
    var out = sizlate.render('<div><ul><li></li></ul></div>', { 'li': [ false ] })
    expect(out).toEqual('<div><ul></ul></div>')
  })
})
