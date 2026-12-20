import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const cli = process.env.CODEBUDDY_CLI
const root = fileURLToPath(new URL('../', import.meta.url))

for (const mode of ['marketplace', 'desktop']) {
  test(`${mode}: Tencent CLI lists the slash command`, { skip: !cli }, async t => {
    const home = mkdtempSync(join(tmpdir(), 'kingdee-cli-'))
    t.after(() => rmSync(home, { recursive: true, force: true }))
    const env = { HOME: home, USERPROFILE: home, PATH: process.env.PATH, npm_config_offline: 'true' }
    const opts = { cwd: home, env, timeout: 15000 }
    const expected = mode === 'desktop' ? '/kingdee-knowledge' : '/kingdee-knowledge:search'
    if (mode === 'desktop') {
      env.CODEBUDDY_CONFIG_DIR = join(home, '.workbuddy')
      execFileSync(process.execPath, [join(root, 'install.mjs')], opts)
    } else {
      execFileSync(cli, ['plugin', 'marketplace', 'add', root], opts)
      execFileSync(cli, ['plugin', 'install', 'kingdee-knowledge@workbuddy-kingdee-knowledge'], opts)
    }
    const child = spawn(cli, ['-p', '--verbose', '--strict-mcp-config', '--input-format', 'stream-json', '--output-format', 'stream-json'], opts)
    const closed = new Promise((resolve, reject) => child.on('close', resolve).on('error', reject))
    const lines = createInterface({ input: child.stdout })
    const ask = () => child.stdin.write('{"type":"control_request","request_id":"check","request":{"subtype":"initialize"}}\n')
    // The first response may contain only built-ins while plugins are loading.
    let names = [], attempts = 0
    try {
      ask()
      for await (const line of lines) {
        const response = JSON.parse(line).response
        if (response?.request_id !== 'check') continue
        names = response.response.commands.map(c => c.name)
        if (names.includes(expected) || ++attempts >= 15) break
        await delay(200)
        ask()
      }
    } finally {
      child.stdin.end()
      await closed
    }
    assert.ok(names.includes(expected), `${names.length} commands; missing ${expected}`)
  })
}
