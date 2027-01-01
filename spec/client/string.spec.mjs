import sizlate from '../../sizlate.js'

describe('In the browser, when rendering a string', function () {
  it('keeps table rows', function () {
    expect(sizlate.render('<tr><td></td></tr>', { td: 'x' })).toEqual('<tr><td>x</td></tr>')
  })

  it('does not load images or run their handlers', function (done) {
    window.sizlateRan = false
    sizlate.render('<img src="nothing.png" onerror="window.sizlateRan = true">', { p: 'x' })
    setTimeout(function () {
      expect(window.sizlateRan).toBe(false)
      done()
    }, 300)
  })

  it('does not match selectors against a wrapper of its own', function () {
    expect(sizlate.render('<p></p>', { 'div > p': 'x' })).toEqual('<p></p>')
  })

  it('accepts a selector that starts with >', function () {
    var out = sizlate.render('<ul><li><a></a></li></ul>', { li: { selectors: { '> a': 'x' } } })
    expect(out).toEqual('<ul><li><a>x</a></li></ul>')
  })

  it('accepts > after a comma too, and leaves it alone inside brackets', function () {
    var html = '<ul><li><i></i><b></b></li></ul>'
    expect(sizlate.render(html, { li: { selectors: { '> i, > b': 'x' } } })).toEqual('<ul><li><i>x</i><b>x</b></li></ul>')
    expect(sizlate.render(html, { 'li:has(> u, > b)': 'x' })).toEqual('<ul><li>x</li></ul>')
  })

  it('escapes a string inside a noscript', function () {
    expect(sizlate.render('<noscript></noscript>', { noscript: '</noscript><b>' }))
      .toEqual('<noscript>&lt;/noscript&gt;&lt;b&gt;</noscript>')
  })
})

describe('In the browser, when an input has been typed into', function () {
  it('shows the new text of a textarea', function () {
    var div = document.createElement('div')
    div.innerHTML = '<textarea></textarea>'
    var textarea = div.querySelector('textarea')
    textarea.value = 'typed'
    sizlate.render(div, { textarea: 'given' })
    expect(textarea.value).toEqual('given')
  })

  it('shows the new value', function () {
    var div = document.createElement('div')
    div.innerHTML = '<input>'
    var input = div.querySelector('input')
    input.value = 'typed'
    sizlate.render(div, { input: 'given' })
    expect(input.value).toEqual('given')
  })
})

describe('In the browser, when a select on the page has been changed', function () {
  it('shows the option it is given', function () {
    var div = document.createElement('div')
    div.innerHTML = '<select><option value="a">A</option><option value="b">B</option></select>'
    var select = div.querySelector('select')
    select.value = 'b'
    sizlate.render(div, { select: 'a' })
    expect(select.value).toEqual('a')
  })
})
