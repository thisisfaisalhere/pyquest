export function replaceBetweenSource(
  source: string,
  before: string,
  after: string,
  text: string,
  fallbackIndex = source.length,
): { from: number; to: number; text: string } {
  const beforeIndex = source.lastIndexOf(before)
  const from = beforeIndex >= 0 ? beforeIndex + before.length : fallbackIndex
  const afterIndex = beforeIndex >= 0 ? source.indexOf(after, from) : -1
  return { from, to: afterIndex >= from ? afterIndex : from, text }
}
