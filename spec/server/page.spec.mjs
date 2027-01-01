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

  it('should add innerHTML exactly as it is given', function () {
    var code = 'if (a<b && c>d) { x("<b>&amp;</b>") }'
    expect(sizlate.render('<script></script>', { script: { innerHTML: code } })).toEqual('<script>' + code + '</script>')
    expect(sizlate.render('<script>' + code + '</script>', { script: { innerHTML: (old) => old + ';' } }))
      .toEqual('<script>' + code + ';</script>')
  })
})

describe('Given a template that has been rendered before', function () {
  // Eleventy layouts put the result of one render inside another.
  var text = '</X><img src="x" title="</X>"> &lt;b&gt; & "q"'

  ;['p', 'title', 'textarea', 'script', 'style', 'noscript', 'iframe', 'noembed', 'noframes', 'xmp'].forEach(function (tag) {
    it('should leave the text of a ' + tag + ' as it is', function () {
      var first = sizlate.render('<' + tag + '></' + tag + '>', { [tag]: text.replace(/X/g, tag) })
      expect(first.match(new RegExp('</' + tag, 'g')).length).toEqual(1)
      expect(sizlate.render(first, { '.other': null })).toEqual(first)
      expect(sizlate.render('<main></main>', { main: { innerHTML: first } })).toEqual('<main>' + first + '</main>')
    })
  })

  it('should escape a textarea once', function () {
    expect(sizlate.render('<textarea>Fish &amp; &lt;b&gt;</textarea>', {})).toEqual('<textarea>Fish &amp; &lt;b&gt;</textarea>')
  })
})

describe('Given a noscript', function () {
  it('should keep the HTML in the template and escape a string', function () {
    var out = sizlate.render('<noscript><p>Hi</p></noscript><noscript class="a"></noscript>', { '.a': '<img src="x">' })
    expect(out).toEqual('<noscript><p>Hi</p></noscript><noscript class="a">&lt;img src="x"></noscript>')
  })
})
