import { describe, it, expect } from 'vitest'
import { Result, MonadicError, ErrorType } from '../src/index.js'

describe('Result', () => {
  // -----------------------------------------------------------------------
  // Costruttori
  // -----------------------------------------------------------------------

  describe('ok', () => {
    it('crea un Ok con il valore dato', () => {
      const r = Result.ok(42)
      expect(r._tag).toBe('Ok')
      expect(r.isOk).toBe(true)
      expect(r.isFail).toBe(false)
      expect(r.value).toBe(42)
    })
  })

  describe('fail', () => {
    it('crea un Fail con stringa (convertita in MonadicError)', () => {
      const r = Result.fail('boom')
      expect(r._tag).toBe('Fail')
      expect(r.isFail).toBe(true)
      expect(r.error).toBeDefined()
      expect(r.error!.message).toBe('boom')
    })

    it('crea un Fail con MonadicError', () => {
      const err = MonadicError.validation('invalid email')
      const r = Result.fail(err)
      expect(r.error).toEqual(err)
    })
  })

  describe('try', () => {
    it('restituisce Ok se fn non lancia', () => {
      const r = Result.try(() => JSON.parse('{"a":1}'))
      expect(r.isOk).toBe(true)
      expect(r.value).toEqual({ a: 1 })
    })

    it('restituisce Fail se fn lancia', () => {
      const r = Result.try(() => JSON.parse('invalid'))
      expect(r.isFail).toBe(true)
      expect(r.error).toBeDefined()
    })
  })

  describe('tryAsync', () => {
    it('restituisce Ok per promise risolta', async () => {
      const r = await Result.tryAsync(() => Promise.resolve(42))
      expect(r.isOk).toBe(true)
      expect(r.value).toBe(42)
    })

    it('restituisce Fail per promise rigettata', async () => {
      const r = await Result.tryAsync(() => Promise.reject(new Error('async fail')))
      expect(r.isFail).toBe(true)
      expect(r.error!.message).toBe('async fail')
    })
  })

  // -----------------------------------------------------------------------
  // Trasformazioni
  // -----------------------------------------------------------------------

  describe('map', () => {
    it('trasforma il valore di Ok', () => {
      const r = Result.ok(2).map(n => n * 3)
      expect(r.value).toBe(6)
    })

    it('non chiama fn su Fail', () => {
      let called = false
      const r = Result.fail<number>('err').map(n => { called = true; return n })
      expect(r.isFail).toBe(true)
      expect(called).toBe(false)
    })
  })

  describe('bind', () => {
    it('catena Result Ok', () => {
      const r = Result.ok(10).bind(n =>
        n > 0 ? Result.ok(n * 2) : Result.fail('negative')
      )
      expect(r.value).toBe(20)
    })

    it('cortocircuita su Fail', () => {
      const r = Result.fail<number>('err').bind(n => Result.ok(n * 2))
      expect(r.isFail).toBe(true)
    })

    it('propaga Fail dalla fn', () => {
      const r = Result.ok(-1).bind(n =>
        n > 0 ? Result.ok(n) : Result.fail('negative')
      )
      expect(r.isFail).toBe(true)
      expect(r.error!.message).toBe('negative')
    })
  })

  describe('bindAsync', () => {
    it('catena async Result Ok', async () => {
      const r = await Result.ok(5).bindAsync(async n => Result.ok(n + 1))
      expect(r.isOk).toBe(true)
      expect(r.value).toBe(6)
    })

    it('cortocircuita async su Fail', async () => {
      const r = await Result.fail<number>('err').bindAsync(async n => Result.ok(n))
      expect(r.isFail).toBe(true)
    })
  })

  describe('mapError', () => {
    it('trasforma l\'errore di Fail', () => {
      const r = Result.fail(MonadicError.create('orig')).mapError(e => ({
        ...e,
        code: 'CUSTOM',
      }))
      expect(r.error!.code).toBe('CUSTOM')
    })

    it('non tocca Ok', () => {
      const r = Result.ok(1).mapError(e => e)
      expect(r.isOk).toBe(true)
    })
  })

  // -----------------------------------------------------------------------
  // Terminazione
  // -----------------------------------------------------------------------

  describe('match', () => {
    it('chiama ok su Ok', () => {
      const val = Result.ok(42).match({ ok: v => `got ${v}`, fail: e => `err` })
      expect(val).toBe('got 42')
    })

    it('chiama fail su Fail', () => {
      const val = Result.fail('boom').match({ ok: v => `got`, fail: e => `err: ${e.message}` })
      expect(val).toBe('err: boom')
    })
  })

  describe('getOrElse', () => {
    it('restituisce il valore su Ok', () => {
      expect(Result.ok(42).getOrElse(0)).toBe(42)
    })

    it('restituisce il fallback su Fail', () => {
      expect(Result.fail<number>('err').getOrElse(0)).toBe(0)
    })
  })

  describe('getOrThrow', () => {
    it('restituisce il valore su Ok', () => {
      expect(Result.ok(42).getOrThrow()).toBe(42)
    })

    it('lancia su Fail', () => {
      expect(() => Result.fail('boom').getOrThrow()).toThrow('boom')
    })
  })

  // -----------------------------------------------------------------------
  // Combinatori
  // -----------------------------------------------------------------------

  describe('combine', () => {
    it('combina più Ok in un tuple', () => {
      const r = Result.combine(Result.ok(1), Result.ok('a'), Result.ok(true))
      expect(r.isOk).toBe(true)
      expect(r.value).toEqual([1, 'a', true])
    })

    it('fallisce al primo Fail', () => {
      const r = Result.combine(Result.ok(1), Result.fail('err'), Result.ok(3))
      expect(r.isFail).toBe(true)
    })
  })

  describe('partition', () => {
    it('separa successi e fallimenti', () => {
      const results = [Result.ok(1), Result.fail<number>('a'), Result.ok(3), Result.fail<number>('b')]
      const { successes, failures } = Result.partition(results)
      expect(successes).toEqual([1, 3])
      expect(failures).toHaveLength(2)
    })
  })
})
