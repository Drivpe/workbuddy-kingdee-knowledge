import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

const name = 'kingdee-knowledge'
const plugin = new URL(`./plugins/${name}/`, import.meta.url)
const home = join(homedir(), '.workbuddy')
const entry = join(home, 'servers', name, 'mcp.mjs')
const configPath = join(home, 'mcp.json')
const read = path => readFileSync(path, 'utf8')
const object = value => value && typeof value === 'object' && !Array.isArray(value)

function install() {
  if (Number(process.versions.node.split('.')[0]) < 22) throw Error('请使用 Node.js 22 或更高版本。')
  const raw = existsSync(configPath) ? read(configPath) : '{}'
  let config
  try { config = JSON.parse(raw.replace(/^\uFEFF/, '')) } catch { throw Error(`请先修复 JSON：${configPath}`) }
  if (!object(config) || ('mcpServers' in config && !object(config.mcpServers))) {
    throw Error(`配置格式不正确：${configPath}`)
  }
  const servers = config.mcpServers ??= {}
  if (name in servers && (servers[name]?.args?.[0] !== entry || servers[name].command !== process.execPath)) {
    throw Error(`已有同名连接器，请先在 WorkBuddy 中确认并移除旧连接器：${name}`)
  }

  const changes = new Map()
  for (const file of ['content.mjs', 'page.mjs', 'core.mjs', 'tools.mjs', 'mcp.mjs']) {
    changes.set(`servers/${name}/${file}`, read(new URL(`server/${file}`, plugin)))
  }
  changes.set(`skills/${name}/SKILL.md`, read(new URL(`skills/${name}/SKILL.md`, plugin)))
  changes.set(`commands/${name}.md`, read(new URL('commands/search.md', plugin)))
  if (!(name in servers)) {
    servers[name] = { command: process.execPath, args: [entry] }
    changes.set('mcp.json', JSON.stringify(config, null, 2) + '\n')
  }

  const backup = join(home, 'backups', `${name}-${Date.now()}`)
  let backedUp = false
  for (const [relative, next] of changes) {
    const target = join(home, relative)
    if (existsSync(target)) {
      const previous = read(target)
      if (previous === next) continue
      const copy = join(backup, relative)
      mkdirSync(dirname(copy), { recursive: true, mode: 0o700 })
      writeFileSync(copy, previous, { flag: 'wx', mode: 0o600 })
      backedUp = true
    }
    mkdirSync(dirname(target), { recursive: true })
    const tmp = `${target}.${randomUUID()}.tmp`
    writeFileSync(tmp, next, { flag: 'wx', mode: 0o600 })
    renameSync(tmp, target)
  }
  if (backedUp) console.log(`已备份变更前的文件：${backup}`)
  console.log(`已写入个人技能、命令和连接器：${home}。请在新项目会话中检查 /${name} 和两个 MCP 工具。`)
}

try { install() } catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
