import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

test('bundled server handles initialize, ping, tools/list, and tools/call errors over stdio', async () => {
  const root = new URL('../plugins/kingdee-knowledge/', import.meta.url)
  const config = JSON.parse(readFileSync(new URL('mcp.json', root), 'utf8'))
  const server = config.mcpServers['kingdee-knowledge']
  assert.equal(server.command, 'node')
  const args = server.args.map(arg => arg.replace('${CODEBUDDY_PLUGIN_ROOT}', fileURLToPath(root)))
  const child = spawn(server.command, args, { env: { ...process.env, ...server.env }, timeout: 5000 })
  const responses = []
  let buf = ''
  child.stdout.setEncoding('utf8')
  child.stdout.on('data', chunk => {
    buf += chunk
    for (const line of buf.split('\n').slice(0, -1)) {
      if (line.trim()) responses.push(JSON.parse(line))
    }
    buf = buf.slice(buf.lastIndexOf('\n') + 1)
  })
  const reqs = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '0' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'ping' },
    { jsonrpc: '2.0', id: 3, method: 'tools/list' },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'kingdee_search', arguments: { keywords: ['1', '2', '3', '4', '5', '6', '7', '8'] } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'nonexistent', arguments: {} } },
  ]
  for (const r of reqs) child.stdin.write(`${JSON.stringify(r)}\n`)
  child.stdin.end()
  await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', code => code === 0 ? resolve() : reject(new Error(`exit ${code}`)))
  })
  assert.equal(responses.length, 5)
  const byId = new Map(responses.map(r => [r.id, r]))
  assert.equal(byId.get(1).result.protocolVersion, '2025-03-26')
  assert.equal(byId.get(1).result.serverInfo.name, 'workbuddy-kingdee-knowledge')
  const manifest = JSON.parse(readFileSync(new URL('.codebuddy-plugin/plugin.json', root), 'utf8'))
  assert.equal(byId.get(1).result.serverInfo.version, manifest.version)
  assert.deepEqual(byId.get(2).result, {})
  assert.deepEqual(byId.get(3).result.tools.map(t => t.name), ['kingdee_search', 'kingdee_read'])
  assert.deepEqual(byId.get(3).result.tools.map(t => t.inputSchema.required), [['keywords'], ['id', 'kind']])
  assert.equal(byId.get(4).result.isError, true)
  assert.match(byId.get(4).result.content[0].text, /TooManyKeywords/)
  assert.equal(byId.get(5).error.code, -32602)
})

test('MCP search uses the configured product again after a one-off override', () => {
  const server = fileURLToPath(new URL('../plugins/kingdee-knowledge/server/mcp.mjs', import.meta.url))
  const offline = 'data:text/javascript,globalThis.fetch = async () => Response.json({ content: [] })'
  const calls = [{}, { product: 1 }, { product: 0 }, {}].map((args, id) => JSON.stringify({
    jsonrpc: '2.0', id, method: 'tools/call',
    params: { name: 'kingdee_search', arguments: { keywords: ['凭证审核'], ...args } },
  }))
  const proc = spawnSync(process.execPath, ['--import', offline, server], {
    env: { ...process.env, KINGDEE_DEFAULT_PRODUCT_ID: '87' },
    input: calls.join('\n') + '\n', encoding: 'utf8', timeout: 5000,
  })
  assert.equal(proc.status, 0, proc.stderr)
  const replies = proc.stdout.trim().split('\n').map(line => JSON.parse(line)).sort((a, b) => a.id - b.id)
  assert.deepEqual(replies.map(r => JSON.parse(r.result.content[0].text).product), [87, 1, 0, 87])
})
