import "server-only"
import { Faker, allLocales, type LocaleDefinition } from "@faker-js/faker"

const fakerRegistry = allLocales as Record<string, LocaleDefinition | undefined>

export function createSeededFaker(
  fakerLocale: string,
  seedVector: number[],
): Faker {
  const definitions = [
    fakerRegistry[fakerLocale],
    fakerRegistry.en,
    fakerRegistry.base,
  ].filter((item): item is LocaleDefinition => Boolean(item))

  const instance = new Faker({ locale: definitions })
  instance.seed(seedVector)
  return instance
}
