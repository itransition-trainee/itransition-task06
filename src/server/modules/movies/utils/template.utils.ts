import "server-only"

export function interpolateTemplate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const replacement = values[key]
    return replacement !== undefined ? String(replacement) : match
  })
}
