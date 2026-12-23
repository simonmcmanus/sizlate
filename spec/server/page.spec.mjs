import { load } from 'cheerio'
import sizlate from '../../sizlate.js'

// The browser build is given parts of a page, so these only run on the server.
describe('Given a whole page', function () {
  it('should keep the doctype, html, head and body', function () {
    var page = '<!DOCTYPE html><html lang="en"><head><title></title></head><body><p></p></body></html>'
    var out = sizlate.render(page, { title: 'Hello', body: { className: 'home' }, p: 'Hi' })
    expect(out).toEqual('<!DOCTYPE html><html lang="en"><head><title>Hello</title></head><body class="home"><p>Hi</p></body></html>')
  })

  it('should allow comments and space before it', function () {
    expect(sizlate.render('\n<!-- layout -->\n<html><head></head><body></body></html>', { body: 'Hi' })).toContain('<body>Hi</body>')
  })
})

describe('Given part of a page', function () {
  it('should not add html, head or body', function () {
    expect(sizlate.render('<header></header>', { header: 'Hi' })).toEqual('<header>Hi</header>')
  })

  it('should keep a head or a body, and add nothing else', function () {
    expect(sizlate.render('<head><title></title></head>', { title: 'Hi' })).toEqual('<head><title>Hi</title></head>')
    expect(sizlate.render('<body class="a"><p></p></body>', { p: 'Hi' })).toEqual('<body class="a"><p>Hi</p></body>')
  })

  it('should not be slowed by comments at the start', function () {
    var start = Date.now()
    sizlate.render('<!---->'.repeat(200) + '<div></div>', { div: 'Hi' })
    expect(Date.now() - start).toBeLessThan(500)
  })

  it('should keep table rows that have no table', function () {
    expect(sizlate.render('<tr><td></td></tr>', { td: 'Hi' })).toEqual('<tr><td>Hi</td></tr>')
  })
})

describe('Given a cheerio node', function () {
  it('should change the node and return what is inside it', function () {
    var $ = load('<div><p></p></div>')
    expect(sizlate.render($('div'), { p: 'Hi' })).toEqual('<p>Hi</p>')
    expect($('p').text()).toEqual('Hi')
  })
})
