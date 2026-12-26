import "server-only"
import seedrandom from "seedrandom"
import { createHash } from "node:crypto"
import type { RngFn } from "../types/rng.types"

export function deriveSeed(...parts: Array<string | number>): string {
  const hash = createHash("sha256")

  for (const part of parts) {
    hash.update(String(part))
    hash.update("\0")
  }

  return hash.digest("hex")
}

export function createRng(seed: string): RngFn {
  const prng = seedrandom(seed)
  return () => prng()
}

export function repeatFractional<T>(
  count: number,
  operation: (value: T) => T,
  initialValue: T,
  rng: RngFn,
): T {
  if (count < 0) {
    throw new Error("Count cannot be negative")
  }

  let current = initialValue

  const whole = Math.floor(count)
  const fraction = count - whole

  for (let i = 0; i < whole; i++) {
    current = operation(current)
  }

  if (fraction > 0 && rng() < fraction) {
    current = operation(current)
  }

  return current
}

export function sampleFractionalCount(rate: number, rng: RngFn): number {
  return repeatFractional(rate, (n) => n + 1, 0, rng)
}

export function randomFloat(rng: RngFn, min: number, max: number): number {
  return min + rng() * (max - min)
}

export function randomInt(rng: RngFn, min: number, max: number): number {
  return Math.floor(randomFloat(rng, min, max + 1))
}

export function pickOne<T>(rng: RngFn, items: readonly T[]): T {
  if (!items.length) {
    throw new Error("Cannot pick from an empty array")
  }

  const index = Math.floor(rng() * items.length)
  return items[index]
}

export function pickUnique<T>(
  rng: RngFn,
  items: readonly T[],
  count: number,
): T[] {
  const pool = [...items]
  const picked: T[] = []
  const target = Math.min(count, pool.length)

  for (let i = 0; i < target; i++) {
    const idx = Math.floor(rng() * pool.length)
    const [item] = pool.splice(idx, 1)

    if (item !== undefined) {
      picked.push(item)
    }
  }

  return picked
}

export function createFakerSeedVector(rng: RngFn): number[] {
  return [
    Math.floor(rng() * 4294967295),
    Math.floor(rng() * 4294967295),
    Math.floor(rng() * 4294967295),
    Math.floor(rng() * 4294967295),
  ]
}
