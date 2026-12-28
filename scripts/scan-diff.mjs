import { execFileSync } from 'node:child_process'

const args = process.argv.slice(2)
const diffArgs = ['diff', '--unified=0', '--no-color']

if (args.includes('--staged')) {
  diffArgs.push('--cached')
} else {
  const rangeIndex = args.indexOf('--range')
  if (rangeIndex !== -1 && args[rangeIndex + 1]) {
    diffArgs.push(args[rangeIndex + 1])
  } else {
    diffArgs.push('HEAD~1..HEAD')
  }
}

const RULES = [
  ['eval', /\beval\s*\(/],
  ['new Function', /\bnew\s+Function\b/],
  ['child_process', /\bchild_process\b/],
  ['exec/spawn', /\b(?:exec|execSync|execFile|execFileSync|spawn|spawnSync|fork)\s*\(/],
  ['network', /\b(?:fetch|http|https|net|dgram|tls|WebSocket)\b/],
  ['process.env', /\bprocess\.env\b/],
  ['destructive fs', /\b(?:unlink|unlinkSync|rmSync|rmdirSync|rimraf)\b/],
  ['invisible/bidi unicode', /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/],
  ['secret pattern', /(?:ghp_|gho_|github_pat_[A-Za-z0-9_]+|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|npm_[A-Za-z0-9]{36})/]
]

const diff = execFileSync('git', diffArgs, { encoding: 'utf8' })
let currentFile = ''
const findings = []

for (const line of diff.split(/\r?\n/)) {
  if (line.startsWith('+++ b/')) {
    currentFile = line.slice(6)
    continue
  }
  if (!line.startsWith('+') || line.startsWith('+++')) {
    continue
  }
  if (currentFile === 'scripts/scan-diff.mjs') {
    continue
  }
  const content = line.slice(1)
  for (const [rule, pattern] of RULES) {
    if (pattern.test(content)) {
      findings.push({ file: currentFile, rule, content: content.trim() })
    }
  }
}

if (findings.length > 0) {
  console.error(`Security diff scan found ${findings.length} item(s) to review:`)
  for (const item of findings) {
    console.error(`  [${item.rule}] ${item.file}: ${item.content}`)
  }
  process.exit(1)
}

console.log('Security diff scan passed: 0 findings.')
