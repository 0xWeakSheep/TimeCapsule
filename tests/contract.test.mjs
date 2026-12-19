import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './fixture.mjs'
import { seal, open } from '../web/seal.js'
test('escrow refuses early release and round-trips after the deadline', async (t) => {
  const { call, read, now, advance } = await fixture(t),
    api = async (fn, ...args) => call(fn, 0, ...args)
  const unlock = now() + 30
  const params = await seal('下次见', unlock, false, api)
  await api('seal', '周末', ...params)
  const row = { ...(await read('capsules', 1)), beacon: 0, id: 1 }
  await assert.rejects(open(row, api))
  await advance(unlock)
  assert.equal(await open(row, api), '下次见')
  await assert.rejects(api('seal', '已过期', ...params))
})
test('Quicknet: reject inconsistent time and prevent premature access', async (t) => {
  const { call, read, now } = await fixture(t)
  const args = await seal('一封信', now() + 600, true)
  await call('seal', 0, '未来', ...args)
  await assert.rejects(call('seal', 0, '错误时间', args[0] + 3, ...args.slice(1)))
  const row = await read('capsules', 1)
  await assert.rejects(open({ ...row, beacon: Number(row.beacon) }), /drand/)
})
