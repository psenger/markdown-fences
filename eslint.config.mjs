import { neostandard, resolveIgnoresFromGitignore } from 'neostandard'

export default neostandard({
  env: ['jest'],
  ignores: [
    ...resolveIgnoresFromGitignore(),
    'dist/**',
    'docs/**',
    'coverage/**'
  ]
})
