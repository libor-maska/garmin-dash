import { describe, expect, it } from 'vitest'

// Dočasný test, aby `npm test` měl co spustit. Smazat s prvním testem parseru.
describe('sanity', () => {
  it('runs TypeScript tests', () => {
    const sum: number = 1 + 1
    expect(sum).toBe(2)
  })
})
