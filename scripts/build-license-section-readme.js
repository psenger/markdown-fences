#!/usr/bin/env node

const fs = require('fs')
const { join } = require('path')
const { devDependencies = {}, dependencies = {} } = require('../package.json')

const thirdPartyNoticeFile = join(__dirname, '..', 'THIRD_PARTY_NOTICES.md')
const nodeModulesDir = join(__dirname, '..', 'node_modules')

/**
 * Sends a String of data to the Mac OSX Buffer, this is very helpful if
 * you are doing something in scratch pad and want to copy it somewhere.
 *
 * this beats Pipe-ing the output to pbcopy directly.
 *
 * @param {string} data - Required UTF-8 String to be copied to the buffer.
 *
 * @return {void}
 *
 * @example
 * pbcopy(JSON.stringify(data, null, 4))
 */
function pbcopy (data) {
  if (process.platform !== 'darwin') return
  const proc = require('child_process').spawn('pbcopy', { env: { LC_CTYPE: 'UTF-8' } })
  proc.on('error', () => {})
  proc.stdin.write(data)
  proc.stdin.end()
}

function normalizeRepositoryUrl (repository) {
  if (!repository) return ''
  let url = typeof repository === 'string' ? repository : repository.url || ''
  if (url.startsWith('github:')) {
    url = 'https://github.com/' + url.slice('github:'.length)
  } else if (/^[\w.-]+\/[\w.-]+$/.test(url)) {
    url = 'https://github.com/' + url
  }
  return url
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^ssh:\/\/git@github\.com\//, 'https://github.com/')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/\.git$/, '')
}

function extractLicense (pkg) {
  if (typeof pkg.license === 'string') return pkg.license
  if (pkg.license && typeof pkg.license.type === 'string') return pkg.license.type
  if (Array.isArray(pkg.licenses)) {
    return pkg.licenses.map((l) => (typeof l === 'string' ? l : l.type)).filter(Boolean).join(', ')
  }
  return 'UNKNOWN'
}

function readPackageMetadata (moduleNames) {
  return [...moduleNames]
    .sort()
    .map((moduleName) => {
      const pkgPath = join(nodeModulesDir, moduleName, 'package.json')
      if (!fs.existsSync(pkgPath)) return null
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      return {
        name: moduleName,
        repository: normalizeRepositoryUrl(pkg.repository) || pkg.homepage || '',
        licenses: extractLicense(pkg)
      }
    })
    .filter(Boolean)
}

const itemTemplate = ({ name, repository, licenses }) => `
- [${name}](${repository}) - ${licenses} License`

const template = (depth, { dependencies: prodDeps, developmentDependencies: devDeps }) => `
${'#'.repeat(depth)} Acknowledgments

This project directly uses the following open-source packages:

${'#'.repeat(depth)}# Dependencies
${prodDeps.map(itemTemplate).join('')}

${'#'.repeat(depth)}# Development Dependencies
${devDeps.map(itemTemplate).join('')}
`

const results = {
  dependencies: readPackageMetadata(Object.keys(dependencies)),
  developmentDependencies: readPackageMetadata(Object.keys(devDependencies))
}

pbcopy(template(2, results))
fs.writeFileSync(thirdPartyNoticeFile, template(1, results), { encoding: 'utf8' })
