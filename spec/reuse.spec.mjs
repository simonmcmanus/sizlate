import sizlate from '../sizlate.js'

describe('Given selectors that are used more than once', function () {
  it('should render the same thing each time', function () {
    var selectors = { p: { selectors: { a: 'new' } } }
    sizlate.render('<p><a></a></p>', selectors)
    expect(sizlate.render('<p><a></a></p>', selectors)).toEqual('<p><a>new</a></p>')
    expect(selectors).toEqual({ p: { selectors: { a: 'new' } } })
  })

  it('should apply nested selectors to every match', function () {
    var out = sizlate.render('<p><a></a></p><p><a></a></p>', { p: { selectors: { a: 'new' } } })
    expect(out).toEqual('<p><a>new</a></p><p><a>new</a></p>')
  })

  it('should accept the same object twice in an array', function () {
    var item = { selectors: { a: 'new' } }
    expect(sizlate.render('<p><a></a></p>', { p: [item, item] })).toEqual('<p><a>new</a></p><p><a>new</a></p>')
  })

  it('should apply an array of selectors in order, and leave the array as it was', function () {
    var selectors = [{ i: '1' }, { i: '2' }]
    expect(sizlate.render('<i></i>', selectors)).toEqual('<i>2</i>')
    expect(selectors).toEqual([{ i: '1' }, { i: '2' }])
  })
})
