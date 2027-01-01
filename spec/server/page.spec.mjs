import sizlate from '../../sizlate.js'

// The browser build is given parts of a page, so these only run on the server.
describe('Given a whole page', function () {
  it('should keep the doctype, html, head and body', function () {
    var page = '<!DOCTYPE html><html lang="en"><head><title></title></head><body><p></p></body></html>'
    var out = sizlate.render(page, { title: 'Hello', body: { className: 'home' }, p: 'Hi' })
    expect(out).toEqual('<!DOCTYPE html><html lang="en"><head><title>Hello</title></head><body class="home"><p>Hi</p></body></html>')
  })
})

describe('Given part of a page', function () {
  it('should not add html, head or body', function () {
    expect(sizlate.render('<header></header>', { header: 'Hi' })).toEqual('<header>Hi</header>')
  })

  it('should keep a head, a body or a table row on its own', function () {
    expect(sizlate.render('<head><title></title></head>', { title: 'Hi' })).toEqual('<head><title>Hi</title></head>')
    expect(sizlate.render('<body class="a"><p></p></body>', { p: 'Hi' })).toEqual('<body class="a"><p>Hi</p></body>')
    expect(sizlate.render('<tr><td></td></tr>', { td: 'Hi' })).toEqual('<tr><td>Hi</td></tr>')
  })
})

describe('Given a script', function () {
  it('should not escape text inside it, so JSON stays readable', function () {
    var out = sizlate.render('<script type="application/ld+json"></script>', { script: '{"a":"b & c"}' })
    expect(out).toEqual('<script type="application/ld+json">{"a":"b & c"}</script>')
  })
})
