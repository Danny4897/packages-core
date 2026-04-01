import { describe, it, expect } from 'vitest'
import { pipe, Result } from '../src/index.js'

describe('pipe', () => {
  it('restituisce il valore iniziale con 0 funzioni', () => {
    expect(pipe(42)).toBe(42)
  })

  it('applica 1 funzione', () => {
    expect(pipe(2, n => n * 3)).toBe(6)
  })

  it('applica 2 funzioni', () => {
    expect(pipe('hello', s => s.toUpperCase(), s => s.length)).toBe(5)
  })

  it('applica 3 funzioni', () => {
    const result = pipe(
      ' hello world ',
      s => s.trim(),
      s => s.toUpperCase(),
      s => s.split(' '),
    )
    expect(result).toEqual(['HELLO', 'WORLD'])
  })

  it('applica fino a 10 funzioni', () => {
    const result = pipe(
      1,
      n => n + 1,  // 2
      n => n + 1,  // 3
      n => n + 1,  // 4
      n => n + 1,  // 5
      n => n + 1,  // 6
      n => n + 1,  // 7
      n => n + 1,  // 8
      n => n + 1,  // 9
      n => n + 1,  // 10
      n => n + 1,  // 11
    )
    expect(result).toBe(11)
  })

  it('funziona con Result in pipeline', () => {
    const result = pipe(
      Result.ok(10),
      r => r.map(n => n * 2),
      r => r.bind(n => n > 0 ? Result.ok(n) : Result.fail('negative')),
      r => r.getOrElse(0),
    )
    expect(result).toBe(20)
  })

  it('gestisce tipi misti nella pipeline', () => {
    const result = pipe(
      42,
      n => String(n),
      s => s.split(''),
      arr => arr.length,
      n => n > 1,
    )
    expect(result).toBe(true)
  })
})
