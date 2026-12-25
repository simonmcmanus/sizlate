import * as cheerio from 'cheerio'
import sizlate from '../../sizlate.js'

describe('When given a cheerio node', function () {
  it('it returns the element as well as what is inside it', function () {
    var $ = cheerio.load('<div id="a"><p></p></div>', null, false)
    expect(sizlate.render($('#a'), { p: 'x' })).toEqual('<div id="a"><p>x</p></div>')
  })

  it('it leaves the text of a noscript in the node as it was', function () {
    var $ = cheerio.load('<noscript></noscript>', { xml: { xmlMode: false } }, false)
    expect(sizlate.render($('noscript'), { b: null })).toEqual('<noscript></noscript>')
    $('noscript').text('<b>')
    expect(sizlate.render($('noscript'), { b: null })).toEqual('<noscript>&lt;b></noscript>')
    expect($('noscript').text()).toEqual('<b>')
  })
})
