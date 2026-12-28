const pkg = require('./package.json')

function bundle (input, file, format) {
  return {
    input,
    output: {
      file,
      format,
      sourcemap: true,
      generatedCode: {
        constBindings: true
      }
    },
    external: [
      'path',
      'fs',
      ...Object.keys(pkg.dependencies || {}),
      ...Object.keys(pkg.peerDependencies || {})
    ]
  }
}

module.exports = [
  bundle('./src/index.js', pkg.main, 'cjs'),
  bundle('./src/index.mjs', pkg.module, 'es')
]
