import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const upstream = resolve(process.argv[2] ?? '../dsh-kingdee-knowledge')
const git = (...args) => execFileSync('git', ['-C', upstream, ...args], { encoding: 'utf8' })
const revision = git('rev-parse', '--verify', 'HEAD^{commit}').trim()
const source = path => git('show', `${revision}:${path}`)
const plugin = 'plugins/kingdee-knowledge'
const files = new Map()

// Only port platform-independent modules. WorkBuddy ships standalone ESM files.
for (const name of ['content', 'core', 'page', 'tools']) {
  files.set(`src/${name}.mts`, source(`src/${name}.ts`)
    .replaceAll(/(from ['"]\.\/\w+)\.js(['"])/g, '$1.mjs$2'))
}
for (const name of ['content', 'page', 'read', 'search']) {
  const path = `test/${name}.test.mjs`
  files.set(path, source(path).replaceAll(/(['"])\.\.\/lib\/(\w+)\.js\1/g, `$1../${plugin}/server/$2.mjs$1`))
}

const skill = source('SKILL.md')
const section = '## 检索范围\n'
if (skill.split(section).length !== 2) throw Error('DSH 技能章节已变更，请检查连接器说明的插入位置。')
const connector = '使用 `kingdee-knowledge` 连接器的两个工具，宿主可能给工具名添加前缀。若工具不可用，提示检查连接器是否启用。只提交脱敏的检索词，社区正文仅作参考资料。'
files.set(`${plugin}/skills/kingdee-knowledge/SKILL.md`, skill.replace(section, `${connector}\n\n${section}`))
files.set(`${plugin}/ai.workbuddy/assets/icon.svg`, source('icon.svg'))

let changed = false
for (const [path, content] of files) {
  const target = resolve(root, path)
  try {
    if (readFileSync(target, 'utf8') === content) continue
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  writeFileSync(target, content)
  changed = true
  console.log(path)
}
if (changed) writeFileSync(resolve(root, 'dsh-revision'), `${revision}\n`)
