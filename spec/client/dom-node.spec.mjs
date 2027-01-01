import sizlate from '../../sizlate.js'

describe('Given a dom node in the page', function () {
  it('should change the node and return it', function () {
    var node = document.createElement('div')
    node.innerHTML = '<ul><li></li></ul>'
    document.body.appendChild(node)

    expect(sizlate.render(node, { li: ['a', 'b'] })).toBe(node)
    expect(node.innerHTML).toEqual('<ul><li>a</li><li>b</li></ul>')

    node.remove()
  })
})
