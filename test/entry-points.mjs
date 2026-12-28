import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import fences, * as esm from '@psenger/markdown-fences'

const require = createRequire(import.meta.url)
const cjs = require('@psenger/markdown-fences')
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const harnessDir = path.join(repoRoot, 'src', 'test_harness')

const EXPECTED_EXPORTS = [
  'generateMarkDownFile',
  'injectCodeFencePosts',
  'injectFileFencePosts',
  'injectJsDoc',
  'injectToc',
  'readContents',
  'writeContents'
]

test('Node loads the correct bundle for each module system and legacy subpaths', () => {
  assert.equal(require.resolve('@psenger/markdown-fences'), require.resolve('../dist/index.js'))
  assert.equal(import.meta.resolve('@psenger/markdown-fences'), new URL('../dist/index.mjs', import.meta.url).href)
  assert.equal(require.resolve('@psenger/markdown-fences/dist/index'), require.resolve('../dist/index.js'))
  assert.equal(
    import.meta.resolve('@psenger/markdown-fences/dist/index.mjs'),
    new URL('../dist/index.mjs', import.meta.url).href
  )
})

test('CJS, ESM named, and ESM default exports have exact bidirectional parity', () => {
  const cjsKeys = Object.keys(cjs).sort()
  const esmNamedKeys = Object.keys(esm).filter((key) => key !== 'default').sort()
  const esmDefaultKeys = Object.keys(fences).sort()

  assert.deepEqual(cjsKeys, EXPECTED_EXPORTS)
  assert.deepEqual(esmNamedKeys, cjsKeys)
  assert.deepEqual(esmDefaultKeys, cjsKeys)
  assert.equal(Object.isFrozen(fences), true)

  for (const name of EXPECTED_EXPORTS) {
    assert.equal(typeof cjs[name], 'function', `cjs.${name}`)
    assert.equal(typeof esm[name], 'function', `esm.${name}`)
    assert.equal(fences[name], esm[name], `default.${name} === esm.${name}`)
  }
})

test('dist/index.mjs executes directly under Node without ReferenceError', () => {
  const distMjs = path.join(repoRoot, 'dist', 'index.mjs')
  execFileSync(process.execPath, [distMjs], { stdio: 'pipe' })
})

test('all seven helpers match byte-for-byte across CJS, ESM named, and ESM default', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-fences-entry-'))
  try {
    const sampleFile = path.join(harnessDir, 'sample.md')
    const [cjsContent, esmContent, defaultContent] = await Promise.all([
      cjs.readContents(sampleFile),
      esm.readContents(sampleFile),
      fences.readContents(sampleFile)
    ])
    assert.equal(esmContent, cjsContent)
    assert.equal(defaultContent, cjsContent)

    const cjsWritten = path.join(tmpDir, 'write-cjs.md')
    const esmWritten = path.join(tmpDir, 'write-esm.md')
    const defaultWritten = path.join(tmpDir, 'write-default.md')
    await Promise.all([
      cjs.writeContents(cjsWritten, cjsContent),
      esm.writeContents(esmWritten, esmContent),
      fences.writeContents(defaultWritten, defaultContent)
    ])
    assert.equal(fs.readFileSync(esmWritten, 'utf8'), fs.readFileSync(cjsWritten, 'utf8'))
    assert.equal(fs.readFileSync(defaultWritten, 'utf8'), fs.readFileSync(cjsWritten, 'utf8'))

    const tocMarkdown = '<!--START_SECTION:toc-->\n<!--END_SECTION:toc-->\n\n## Example'
    const cjsToc = await cjs.injectToc(tocMarkdown)
    assert.equal(await esm.injectToc(tocMarkdown), cjsToc)
    assert.equal(await fences.injectToc(tocMarkdown), cjsToc)

    const fileBaseDir = path.join(harnessDir, 'generateMarkDownFile')
    const fileMarkdown = '# Start\n\n<!--START_SECTION:file:INSTALL.md-->\n<!--END_SECTION:file:INSTALL.md-->\n\n## End'
    const cjsFileInject = await cjs.injectFileFencePosts(fileMarkdown, fileBaseDir)
    assert.equal(await esm.injectFileFencePosts(fileMarkdown, fileBaseDir), cjsFileInject)
    assert.equal(await fences.injectFileFencePosts(fileMarkdown, fileBaseDir), cjsFileInject)

    const codeMarkdown = '# Start\n\n<!--START_CODE_FENCE_SECTION:javascript:file:foo.js-->\n<!--END_CODE_FENCE_SECTION:javascript:file:foo.js-->\n\n## End'
    const cjsCodeInject = await cjs.injectCodeFencePosts(codeMarkdown, harnessDir)
    assert.equal(await esm.injectCodeFencePosts(codeMarkdown, harnessDir), cjsCodeInject)
    assert.equal(await fences.injectCodeFencePosts(codeMarkdown, harnessDir), cjsCodeInject)

    const jsDocMarkdown = '# Start\n\n<!--START_SECTION:jsdoc-->\n<!--END_SECTION:jsdoc-->\n\n## End'
    const jsDocFiles = [path.join(harnessDir, 'foo.js')]
    const cjsJsDoc = await cjs.injectJsDoc(jsDocMarkdown, jsDocFiles)
    assert.equal(await esm.injectJsDoc(jsDocMarkdown, jsDocFiles), cjsJsDoc)
    assert.equal(await fences.injectJsDoc(jsDocMarkdown, jsDocFiles), cjsJsDoc)

    const inputReadme = path.join(fileBaseDir, '.README.md')
    const outCjs = path.join(tmpDir, 'README-cjs.md')
    const outEsm = path.join(tmpDir, 'README-esm.md')
    const outDefault = path.join(tmpDir, 'README-default.md')
    await cjs.generateMarkDownFile(inputReadme, outCjs, fileBaseDir, jsDocFiles)
    await esm.generateMarkDownFile(inputReadme, outEsm, fileBaseDir, jsDocFiles)
    await fences.generateMarkDownFile(inputReadme, outDefault, fileBaseDir, jsDocFiles)
    const expectedReadme = fs.readFileSync(outCjs, 'utf8')
    assert.equal(fs.readFileSync(outEsm, 'utf8'), expectedReadme)
    assert.equal(fs.readFileSync(outDefault, 'utf8'), expectedReadme)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})
