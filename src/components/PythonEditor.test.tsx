import { describe, expect, it } from 'vitest'
import { replaceBetweenSource } from './editorSource'

describe('PythonEditor replacement target', () => {
  it('replaces an operator repeatedly without duplicating tokens', () => {
    const replace = (source: string, operator: string) => {
      const replacement = replaceBetweenSource(
        source,
        'burn_fuel = fuel_per_second',
        'burn_seconds',
        ` ${operator} `,
      )
      return `${source.slice(0, replacement.from)}${replacement.text}${source.slice(replacement.to)}`
    }
    const withPlus = replace('burn_fuel = fuel_per_second  burn_seconds', '+')
    expect(withPlus).toBe('burn_fuel = fuel_per_second + burn_seconds')
    expect(replace(withPlus, '*')).toBe(
      'burn_fuel = fuel_per_second * burn_seconds',
    )
  })
})
