import sizlate from '../sizlate.js'

describe('classifyKeys', function () {
  it('should turn keys into class selectors, in the same order', function () {
    expect(sizlate.classifyKeys([{ name: 'Ann' }, { name: 'Bob' }])).toEqual([{ '.name': 'Ann' }, { '.name': 'Bob' }])
  })

  it('should accept a single object', function () {
    expect(sizlate.classifyKeys({ name: 'Ann' })).toEqual({ '.name': 'Ann' })
  })

  it('should give an empty object for a missing row', function () {
    expect(sizlate.classifyKeys([null, { name: 'Bob' }])).toEqual([{}, { '.name': 'Bob' }])
  })

  it('should give the data back when the option is off', function () {
    var data = [{ name: 'Ann' }]
    expect(sizlate.classifyKeys(data, { classifyKeys: false })).toBe(data)
  })

  it('should fill a list', function () {
    var rows = sizlate.classifyKeys([{ name: 'Ann' }, { name: 'Bob' }]).map(function (selectors) { return { selectors: selectors } })
    var out = sizlate.render('<ul><li><b class="name"></b></li></ul>', { li: rows })
    expect(out).toEqual('<ul><li><b class="name">Ann</b></li><li><b class="name">Bob</b></li></ul>')
  })
})
