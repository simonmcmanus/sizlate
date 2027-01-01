import sizlate from '../sizlate.js'

var html = '<select><option value="a" selected="">A</option><option value="b">B</option><option>C</option></select>'
var chosen = (out) => (out.match(/<option[^>]*selected[^>]*>([^<]*)/g) || []).map((tag) => tag.split('>')[1])

describe('When a select is given a string', function () {
  it('it chooses the option with that value and keeps them all', function () {
    var out = sizlate.render(html, { select: 'b' })
    expect(out.match(/<option/g).length).toEqual(3)
    expect(chosen(out)).toEqual(['B'])
  })

  it('it uses the text of an option that has no value', function () {
    expect(chosen(sizlate.render(html, { select: { innerText: 'C' } }))).toEqual(['C'])
  })

  it('a function is given the chosen value', function () {
    var out = sizlate.render(html, { select: { innerText: (old) => old === 'a' ? 'b' : 'C' } })
    expect(chosen(out)).toEqual(['B'])
  })

  it('it chooses among options added by selectors', function () {
    var out = sizlate.render('<select><option></option></select>', {
      select: { selectors: { option: ['x', 'y'] }, innerText: 'y' }
    })
    expect(chosen(out)).toEqual(['y'])
  })

  it('it leaves the choice alone, and warns, when no option has the value', function () {
    var warnings = []
    var out = sizlate.render(html, { select: 'z' }, { warn: (message) => warnings.push(message) })
    expect(chosen(out)).toEqual(['A'])
    expect(warnings).toEqual(['Sizlate: nothing matches "select > option with value z"'])
  })
})
