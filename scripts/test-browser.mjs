// Runs the specs in spec and spec/client in Chromium.
import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { rollup } from 'rollup'
import { plugins } from '../rollup.config.mjs'

const require = createRequire(import.meta.url)
const specs = ['spec', 'spec/client'].flatMap((folder) =>
    readdirSync(folder).filter((file) => file.endsWith('.spec.mjs')).map((file) => resolve(folder, file)))

// One entry that imports every spec.
const entry = {
    name: 'every-spec',
    resolveId: (id) => id === 'every-spec' ? id : null,
    load: (id) => id === 'every-spec' ? specs.map((spec) => `import ${JSON.stringify(spec)}`).join('\n') : null
}
const bundle = await rollup({ input: 'every-spec', plugins: [entry, ...plugins] })
const { output } = await bundle.generate({ format: 'iife' })

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
let failed = true
try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const file of ['jasmine.js', 'jasmine-html.js', 'boot0.js']) {
        await page.addScriptTag({ path: require.resolve(`jasmine-core/lib/jasmine-core/${file}`) })
    }
    await page.addScriptTag({ content: output[0].code })
    const result = await page.evaluate(async () => {
        const failures = []
        let count = 0
        const env = window.jasmine.getEnv()
        env.addReporter({
            specDone: (spec) => {
                count++
                spec.failedExpectations.forEach((e) => failures.push(`${spec.fullName}: ${e.message}`))
            },
            suiteDone: (suite) => suite.failedExpectations.forEach((e) => failures.push(`${suite.fullName}: ${e.message}`))
        })
        const done = await env.execute()
        return { count, failures, status: done.overallStatus }
    })
    const problems = [...errors, ...result.failures]
    problems.forEach((problem) => console.error(problem))
    console.log(`${result.count} specs in the browser, ${problems.length} failures`)
    failed = problems.length > 0 || result.status !== 'passed'
} finally {
    await browser.close()
}
process.exit(failed ? 1 : 0)
