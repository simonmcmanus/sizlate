import sizlate from '../sizlate.js'

describe('Given an object', function () {
  it('should remove an attribute that is null, and leave one that is undefined', function () {
    var out = sizlate.render('<a href="/" title="old"></a>', { a: { href: undefined, title: null } })
    expect(out).toEqual('<a href="/"></a>')
  })

  it('should write false as text, for attributes such as aria-expanded', function () {
    expect(sizlate.render('<a></a>', { a: { 'aria-expanded': false } })).toEqual('<a aria-expanded="false"></a>')
  })

  it('should add several classes at once', function () {
    expect(sizlate.render('<a class="one"></a>', { a: { className: 'two three' } })).toEqual('<a class="one two three"></a>')
  })

  it('should ignore a className that is empty', function () {
    ;[null, undefined, false, ''].forEach(function (className) {
      expect(sizlate.render('<a class="one"></a>', { a: { className: className } })).toEqual('<a class="one"></a>')
    })
  })

  it('should leave the content alone when innerText or innerHTML is null', function () {
    var out = sizlate.render('<b>old</b><i>old</i>', { b: { innerText: null }, i: { innerHTML: null } })
    expect(out).toEqual('<b>old</b><i>old</i>')
  })

  it('should escape quotes in attributes', function () {
    expect(sizlate.render('<a></a>', { a: { title: '"hi" & bye' } })).toEqual('<a title="&quot;hi&quot; &amp; bye"></a>')
  })
})

describe('Given a function', function () {
  it('should call it with the attribute of each match', function () {
    var out = sizlate.render('<a href="/1"></a><a href="/2"></a>', { a: { href: function (href) { return href + '/edit' } } })
    expect(out).toEqual('<a href="/1/edit"></a><a href="/2/edit"></a>')
  })

  it('should call it with the innerHTML of each match', function () {
    var out = sizlate.render('<p><b>1</b></p><p>2</p>', { p: { innerHTML: function (html) { return html + '!' } } })
    expect(out).toEqual('<p><b>1</b>!</p><p>2!</p>')
  })

  it('should leave a match alone when the function returns nothing', function () {
    var change = function (old) { return old === 'b' ? 'new' : undefined }
    expect(sizlate.render('<p>a</p><p>b</p>', { p: { innerText: change } })).toEqual('<p>a</p><p>new</p>')
    expect(sizlate.render('<p>a</p><p>b</p>', { p: { innerHTML: change } })).toEqual('<p>a</p><p>new</p>')
  })
})

describe('Given a regex', function () {
  it('should work on innerHTML', function () {
    var out = sizlate.render('<p><b>old</b></p>', { p: { innerHTML: { regex: /old/, value: 'new' } } })
    expect(out).toEqual('<p><b>new</b></p>')
  })

  it('should allow the match to be removed', function () {
    expect(sizlate.render('<p>abc</p>', { p: { innerText: { regex: /b/, value: '' } } })).toEqual('<p>ac</p>')
  })

  it('should skip an attribute that is not there', function () {
    expect(sizlate.render('<a></a>', { a: { href: { regex: /a/, value: 'b' } } })).toEqual('<a></a>')
  })
})

describe('Given a function or a regex for className', function () {
  it('should add the result to the classes already there', function () {
    var add = function (className) { return className + '-new' }
    expect(sizlate.render('<a class="one"></a>', { a: { className: add } })).toEqual('<a class="one one-new"></a>')
    expect(sizlate.render('<a class="one"></a>', { a: { className: { regex: /one/, value: 'two' } } })).toEqual('<a class="one two"></a>')
  })
})

describe('Given a selector that matches inputs and other elements', function () {
  it('should set each one in its own way', function () {
    var out = sizlate.render('<p class="a"></p><input class="a">', { '.a': 'hi' })
    expect(out).toEqual('<p class="a">hi</p><input class="a" value="hi">')
  })
})
