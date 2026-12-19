import sodium from 'libsodium-wrappers'
import fs from 'node:fs'
import { zeroHash } from 'viem'
await sodium.ready
// Offline demo only. The host is a trusted custodian and can read the escrow file.
function getKey(c, key) {
  if (!/^0x[0-9a-f]{64}$/.test(key)) throw Error('key')
  return JSON.parse(fs.readFileSync(c.dir + '/' + key + '.key'))
}
export const project = {
  name: 'TimeCapsule',
  port: 4312,
  table: 'capsules',
  detail: () => ({}),
  actions: {
    issue(c, a, unlock) {
      if (!Number.isSafeInteger(unlock) || unlock <= c.now() || unlock > c.now() + 315360000)
        throw Error('time')
      const pair = sodium.crypto_box_keypair(),
        key = '0x' + sodium.to_hex(pair.publicKey)
      fs.writeFileSync(
        c.dir + '/' + key + '.key',
        JSON.stringify({ unlock, secret: sodium.to_hex(pair.privateKey) }),
        { flag: 'wx', mode: 0o600 },
      )
      return { key }
    },
    seal(c, a, label, unlock, beacon, key, payload) {
      if (!beacon && (key === zeroHash || getKey(c, key).unlock !== unlock)) throw Error('mismatch')
      return c.write(a, 'seal', [label, unlock, beacon, key, payload])
    },
    async release(c, a, id) {
      const row = await c.read('capsules', id)
      if (row.beacon || row.unlock > c.now()) throw Error('locked')
      const saved = getKey(c, row.escrow_key)
      if (saved.unlock !== Number(row.unlock)) throw Error('mismatch')
      return { secret: saved.secret }
    },
  },
}
