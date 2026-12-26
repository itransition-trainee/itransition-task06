const SEED_UINT32_COUNT = 2
const UINT32_BIT_SHIFT = BigInt(32)

export function generateRandomSeed() {
  const buffer = new Uint32Array(SEED_UINT32_COUNT)

  crypto.getRandomValues(buffer)

  const high = BigInt(buffer[0] ?? 0)
  const low = BigInt(buffer[1] ?? 0)

  return ((high << UINT32_BIT_SHIFT) | low).toString()
}
