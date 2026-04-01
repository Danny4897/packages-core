import { describe, it, expect } from 'vitest'
import { trySync, tryAsync } from '../src/index.js'

describe('trySync', () => {
  it('cattura il risultato di una funzione che non lancia', () => {
    const r = trySync(() => 42)
    expect(r.isOk).toBe(true)
    expect(r.value).toBe(42)
  })

  it('cattura l\'errore di una funzione che lancia', () => {
    const r = trySync(() => { throw new Error('sync fail') })
    expect(r.isFail).toBe(true)
    expect(r.error!.message).toBe('sync fail')
  })

  it('gestisce errori non-Error', () => {
    const r = trySync(() => { throw 'string error' })
    expect(r.isFail).toBe(true)
    expect(r.error!.message).toBe('string error')
  })
})

describe('tryAsync', () => {
  it('cattura il risultato di una promise risolta', async () => {
    const r = await tryAsync(() => Promise.resolve('ok'))
    expect(r.isOk).toBe(true)
    expect(r.value).toBe('ok')
  })

  it('cattura l\'errore di una promise rigettata', async () => {
    const r = await tryAsync(() => Promise.reject(new Error('async fail')))
    expect(r.isFail).toBe(true)
    expect(r.error!.message).toBe('async fail')
  })

  it('cattura eccezioni sincrone dentro la fn async', async () => {
    const r = await tryAsync(async () => { throw new Error('thrown in async') })
    expect(r.isFail).toBe(true)
    expect(r.error!.message).toBe('thrown in async')
  })
})
