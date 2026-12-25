import sizlate from '../sizlate.js'

describe('When text goes into an element whose contents are not escaped', function () {
  it('a string cannot close a script early', function () {
    var out = sizlate.render('<div><script></scr' + 'ipt></div>', { script: '"</scr' + 'ipt><b>x</b>"' })
    var page = new RegExp('</scr' + 'ipt>', 'g')
    expect(out.match(page).length).toEqual(1)
    expect(out).toContain('\\u003c/script>')
  })

  it('a string cannot close a style early', function () {
    var out = sizlate.render('<div><style></style></div>', { style: '</style><b>x</b>' })
    expect(out.match(/<\/style>/g).length).toEqual(1)
  })
})

describe('When an input is given innerText', function () {
  it('it sets the value, as a plain string does', function () {
    expect(sizlate.render('<input>', { input: { innerText: 'hi' } })).toEqual('<input value="hi">')
  })

  it('a function is given the old value', function () {
    var out = sizlate.render('<input value="a">', { input: { innerText: (value) => value + 'b' } })
    expect(out).toEqual('<input value="ab">')
  })
})

describe('When given a regex with nothing to replace it with', function () {
  it('it leaves the attribute as it was', function () {
    expect(sizlate.render('<a href="q">x</a>', { a: { href: { regex: /q/ } } })).toEqual('<a href="q">x</a>')
  })
})

describe('When given a BigInt', function () {
  it('it is written like a number', function () {
    expect(sizlate.render('<p></p>', { p: BigInt(10) })).toEqual('<p>10</p>')
  })
})

describe('When the template or the value has characters outside ASCII', function () {
  it('they are kept as they are', function () {
    expect(sizlate.render('<p title="café">£</p><b></b>', { b: 'é — 🌳' }))
      .toEqual('<p title="café">£</p><b>é — 🌳</b>')
  })
})
