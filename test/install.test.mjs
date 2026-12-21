import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = file => JSON.parse(readFileSync(file, 'utf8'))
const name = 'kingdee-knowledge'
const entry = json(join(root, '.codebuddy-plugin/marketplace.json')).plugins[0]
const plugin = join(root, entry.source)

function profile(t) {
  const home = mkdtempSync(join(tmpdir(), 'kingdee test-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const dir = join(home, '.workbuddy')
  mkdirSync(dir)
  const install = () => spawnSync(process.execPath, [join(root, 'install.mjs')], {
    cwd: home, env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8',
  })
  return { dir, install, config: join(dir, 'mcp.json') }
}

test('marketplace ships a skill and an explicit slash command, not just MCP tools', () => {
  const manifest = json(join(plugin, '.codebuddy-plugin/plugin.json'))
  assert.equal(manifest.name, name)
  assert.equal(manifest.version, entry.version)
  const skill = readFileSync(join(plugin, 'skills', name, 'SKILL.md'), 'utf8')
  const command = readFileSync(join(plugin, 'commands/search.md'), 'utf8')
  assert.match(skill, /^name: kingdee-knowledge\r?$/m)
  assert.match(command, /\$ARGUMENTS/)
  assert.doesNotMatch(command, /^argument-hint:.*版本/m)
  for (const text of [skill, command]) {
    assert.match(text, /不询问产品线或版本/)
    assert.match(text, /搜不到.*时可自行换线/)
  }
  assert.match(skill, /product: 0.*无需用户确认/)
})

test('desktop installation is self-contained, repeatable and preserves other connectors', t => {
  const { dir, install, config } = profile(t)
  const existing = { mcpServers: { example: { command: 'example' } }, other: true }
  writeFileSync(config, JSON.stringify(existing))
  for (let i = 0; i < 2; i++) {
    const result = install()
    assert.equal(result.status, 0, result.stderr)
  }
  const conf = json(config)
  const backups = readdirSync(join(dir, 'backups'))
  assert.equal(backups.length, 1)
  assert.deepEqual(json(join(dir, 'backups', backups[0], 'mcp.json')), existing)
  const server = conf.mcpServers[name]
  delete conf.mcpServers[name]
  assert.deepEqual(conf, existing)
  assert.ok(server.args[0].startsWith(dir))
  assert.match(readFileSync(join(dir, 'commands', `${name}.md`), 'utf8'), /\$ARGUMENTS/)
  assert.match(readFileSync(join(dir, 'skills', name, 'SKILL.md'), 'utf8'), /kingdee_read/)
  const proc = spawnSync(server.command, server.args, { cwd: dir, encoding: 'utf8', timeout: 5000,
    input: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n' })
  assert.equal(proc.status, 0, proc.stderr)
  const { tools } = JSON.parse(proc.stdout).result
  assert.deepEqual(tools.map(t => t.name), ['kingdee_search', 'kingdee_read'])
  const product = tools[0].inputSchema.properties.product.description
  assert.match(product, /省略/)
  assert.match(product, /不询问产品线或版本/)
  assert.match(product, /搜不到.*时可自行换线/)
})

test('conflicts and invalid configuration stop before touching the profile', t => {
  const { dir, install, config } = profile(t)
  for (const content of ['{', '{"mcpServers":[]}', '{"mcpServers":{"kingdee-knowledge":{"command":"other"}}}']) {
    writeFileSync(config, content)
    assert.notEqual(install().status, 0)
    assert.equal(readFileSync(config, 'utf8'), content)
    assert.equal(existsSync(join(dir, 'commands')), false)
  }
})
