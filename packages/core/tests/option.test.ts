import { describe, it, expect } from 'vitest'
import { Option } from '../src/index.js'

describe('Option', () => {
  // -----------------------------------------------------------------------
  // Costruttori
  // -----------------------------------------------------------------------

  describe('some', () => {
    it('crea un Some con il valore dato', () => {
      const o = Option.some(42)
      expect(o._tag).toBe('Some')
      expect(o.isSome).toBe(true)
      expect(o.isNone).toBe(false)
    })
  })

  describe('none', () => {
    it('crea un None', () => {
      const o = Option.none()
      expect(o._tag).toBe('None')
      expect(o.isNone).toBe(true)
      expect(o.isSome).toBe(false)
    })
  })

  describe('from', () => {
    it('converte valore non-null in Some', () => {
      expect(Option.from(42).isSome).toBe(true)
      expect(Option.from('hello').isSome).toBe(true)
      expect(Option.from(0).isSome).toBe(true)
      expect(Option.from('').isSome).toBe(true)
      expect(Option.from(false).isSome).toBe(true)
    })

    it('converte null/undefined in None', () => {
      expect(Option.from(null).isNone).toBe(true)
      expect(Option.from(undefined).isNone).toBe(true)
    })
  })

  // -----------------------------------------------------------------------
  // Trasformazioni
  // -----------------------------------------------------------------------

  describe('map', () => {
    it('trasforma il valore di Some', () => {
      const o = Option.some(2).map(n => n * 3)
      expect(o.isSome).toBe(true)
      expect(o.getOrElse(0)).toBe(6)
    })

    it('non chiama fn su None', () => {
      let called = false
      const o = Option.none<number>().map(n => { called = true; return n })
      expect(o.isNone).toBe(true)
      expect(called).toBe(false)
    })
  })

  describe('bind', () => {
    it('catena Option Some', () => {
      const o = Option.some(10).bind(n =>
        n > 0 ? Option.some(n * 2) : Option.none()
      )
      expect(o.getOrElse(0)).toBe(20)
    })

    it('cortocircuita su None', () => {
      const o = Option.none<number>().bind(n => Option.some(n * 2))
      expect(o.isNone).toBe(true)
    })

    it('propaga None dalla fn', () => {
      const o = Option.some(-1).bind(n =>
        n > 0 ? Option.some(n) : Option.none()
      )
      expect(o.isNone).toBe(true)
    })
  })

  // -----------------------------------------------------------------------
  // Terminazione
  // -----------------------------------------------------------------------

  describe('match', () => {
    it('chiama some su Some', () => {
      const val = Option.some(42).match({ some: v => `got ${v}`, none: () => 'empty' })
      expect(val).toBe('got 42')
    })

    it('chiama none su None', () => {
      const val = Option.none().match({ some: v => `got`, none: () => 'empty' })
      expect(val).toBe('empty')
    })
  })

  describe('getOrElse', () => {
    it('restituisce il valore su Some', () => {
      expect(Option.some(42).getOrElse(0)).toBe(42)
    })

    it('restituisce il fallback su None', () => {
      expect(Option.none<number>().getOrElse(0)).toBe(0)
    })
  })

  describe('toResult', () => {
    it('converte Some in Ok', () => {
      const r = Option.some(42).toResult('missing')
      expect(r.isOk).toBe(true)
      expect(r.value).toBe(42)
    })

    it('converte None in Fail', () => {
      const r = Option.none().toResult('value is missing')
      expect(r.isFail).toBe(true)
      expect(r.error!.message).toBe('value is missing')
    })
  })
})
