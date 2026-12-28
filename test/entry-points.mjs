import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import fences, * as esm from '@psenger/markdown-fences'

const require = createRequire(import.meta.url)
const cjs = require('@psenger/markdown-fences')

test('Node loads the correct bundle for each module system', () => {
  assert.equal(require.resolve('@psenger/markdown-fences'), require.resolve('../dist/index.js'))
  assert.equal(import.meta.resolve('@psenger/markdown-fences'), new URL('../dist/index.mjs', import.meta.url).href)
})

test('ES module named and default imports expose the CommonJS helpers', async () => {
  for (const name of Object.keys(cjs)) {
    assert.equal(typeof esm[name], 'function', name)
    assert.equal(fences[name], esm[name], name)
  }

  const markdown = '<!--START_SECTION:toc-->\n<!--END_SECTION:toc-->\n\n## Example'
  assert.equal(await esm.injectToc(markdown), await cjs.injectToc(markdown))
})
