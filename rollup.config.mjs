import alias from '@rollup/plugin-alias'
import commonjs from '@rollup/plugin-commonjs'
import resolve from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'

// The browser build is the same code as the server's, with client/dom.js in place of server/dom.js.
export const plugins = [
    alias({ entries: [{ find: '../server/dom', replacement: '../client/dom' }] }),
    resolve(),
    commonjs()
]

export default ['sizlate-module.mjs', 'sizlate-module-min.mjs'].map((file) => ({
    input: 'browser.mjs',
    output: { file, format: 'es' },
    plugins: file.includes('-min') ? [...plugins, terser()] : plugins
}))
