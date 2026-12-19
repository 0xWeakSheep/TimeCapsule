#pragma version 0.4.3

struct Capsule:
    author: address
    label: String[64]
    unlock: uint256
    beacon: uint256
    escrow_key: bytes32
    payload: Bytes[4096]

event Sealed:
    number: indexed(uint256)
    author: indexed(address)
    unlock: uint256

count: public(uint256)
capsules: public(HashMap[uint256, Capsule])

@external
def seal(label: String[64], unlock: uint256, beacon: uint256, escrow_key: bytes32, payload: Bytes[4096]):
    assert len(label) > 0 and len(payload) > 48
    assert block.timestamp < unlock and unlock <= block.timestamp + 10 * 365 * 86400
    if beacon == 0:
        assert escrow_key != empty(bytes32)
    else:
        # drand quicknet broadcasts its first round at genesis.
        assert escrow_key == empty(bytes32)
        assert unlock == 1692803367 + (beacon - 1) * 3
    self.count += 1
    self.capsules[self.count] = Capsule(author=msg.sender, label=label, unlock=unlock, beacon=beacon, escrow_key=escrow_key, payload=payload)
    log Sealed(number=self.count, author=msg.sender, unlock=unlock)
