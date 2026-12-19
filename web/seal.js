import sodium from 'libsodium-wrappers'
import { mainnetClient, defaultChainInfo, timelockEncrypt, timelockDecrypt, Buffer } from 'tlock-js'
const blank = '0x' + '0'.repeat(64)
const network = mainnetClient()
// Pin Quicknet metadata; encryption works offline. Unlocking fetches the public beacon.
network.chain = () => ({ info: async () => defaultChainInfo })
export async function seal(text, unlock, online, api) {
  await sodium.ready
  if (online) {
    const beacon = 1 + Math.ceil((unlock - defaultChainInfo.genesis_time) / 3)
    const payload = await timelockEncrypt(beacon, Buffer.from(text), network)
    return [
      defaultChainInfo.genesis_time + (beacon - 1) * 3,
      beacon,
      blank,
      '0x' + Buffer.from(payload).toString('hex'),
    ]
  }
  const { key } = await api('issue', unlock)
  const bytes = sodium.crypto_box_seal(text, sodium.from_hex(key.slice(2)))
  return [unlock, 0, key, '0x' + sodium.to_hex(bytes)]
}
export async function open(r, api, t = (en) => en) {
  await sodium.ready
  const bytes = sodium.from_hex(r.payload.slice(2))
  if (+r.beacon) {
    try {
      return (await timelockDecrypt(Buffer.from(bytes).toString(), network)).toString()
    } catch {
      throw Error(
        t(
          'Could not verify the drand beacon. Check your connection and try again.',
          '无法验证 drand 信标，请确认网络连接并稍后重试。',
        ),
      )
    }
  }
  const { secret } = await api('release', r.id)
  return sodium.to_string(
    sodium.crypto_box_seal_open(
      bytes,
      sodium.from_hex(r.escrow_key.slice(2)),
      sodium.from_hex(secret),
    ),
  )
}
