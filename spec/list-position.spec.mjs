import sizlate from '../sizlate.js'

describe('Given a list', function () {
  it('should repeat the item where it was, before what follows it', function () {
    var out = sizlate.render('<ul><li class="item"></li><li class="last">end</li></ul>', { '.item': ['a', 'b'] })
    expect(out).toEqual('<ul><li class="item">a</li><li class="item">b</li><li class="last">end</li></ul>')
  })

  it('should repeat an item that has no parent', function () {
    expect(sizlate.render('<li></li>', { li: ['a', 'b'] })).toEqual('<li>a</li><li>b</li>')
  })

  it('should fill each matching list once', function () {
    var out = sizlate.render('<ul><li></li></ul><ol><li></li></ol>', { li: ['a', 'b'] })
    expect(out).toEqual('<ul><li>a</li><li>b</li></ul><ol><li>a</li><li>b</li></ol>')
  })

  it('should flatten an array inside an array', function () {
    expect(sizlate.render('<ul><li></li></ul>', { li: [['a', 'b'], 'c'] })).toEqual('<ul><li>a</li><li>b</li><li>c</li></ul>')
  })

  it('should build lists inside lists', function () {
    var year = function (name, posts) { return { selectors: { h2: name, li: posts } } }
    var out = sizlate.render('<section><h2></h2><ul><li></li></ul></section>', { section: [year('2026', ['a', 'b']), year('2025', ['c'])] })
    expect(out).toEqual('<section><h2>2026</h2><ul><li>a</li><li>b</li></ul></section><section><h2>2025</h2><ul><li>c</li></ul></section>')
  })
})
