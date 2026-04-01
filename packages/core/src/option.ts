import type { MonadicError as MonadicErrorType } from './error.js'
import { Result } from './result.js'

// ---------------------------------------------------------------------------
// Tagged union
// ---------------------------------------------------------------------------

/** Variante Some di Option */
export interface Some<T> {
  readonly _tag: 'Some'
  readonly value: T
}

/** Variante None di Option */
export interface None {
  readonly _tag: 'None'
}

/**
 * Option monadico — rappresenta la presenza (`Some`) o l'assenza (`None`)
 * di un valore, senza usare `null` / `undefined`.
 *
 * @example
 * ```ts
 * import { Option } from '@monadic/core'
 * const name = Option.from(user?.name).map(n => n.trim()).getOrElse('Anonymous')
 * ```
 */
export type OptionType<T> = Some<T> | None

// ---------------------------------------------------------------------------
// Helpers interni
// ---------------------------------------------------------------------------

function mkSome<T>(value: T): OptionType<T> {
  return { _tag: 'Some', value }
}

const NONE: None = { _tag: 'None' }

function mkNone<T>(): OptionType<T> {
  return NONE as OptionType<T>
}

// ---------------------------------------------------------------------------
// Guardie
// ---------------------------------------------------------------------------

/** Type guard: `true` se Option è Some */
export function isSome<T>(option: OptionType<T>): option is Some<T> {
  return option._tag === 'Some'
}

/** Type guard: `true` se Option è None */
export function isNone<T>(option: OptionType<T>): option is None {
  return option._tag === 'None'
}

// ---------------------------------------------------------------------------
// Operazioni standalone
// ---------------------------------------------------------------------------

function mapFn<T, U>(option: OptionType<T>, fn: (value: T) => U): OptionType<U> {
  return isSome(option) ? mkSome(fn(option.value)) : mkNone()
}

function bindFn<T, U>(option: OptionType<T>, fn: (value: T) => OptionType<U>): OptionType<U> {
  return isSome(option) ? fn(option.value) : mkNone()
}

function matchFn<T, U>(option: OptionType<T>, cases: { some: (v: T) => U; none: () => U }): U {
  return isSome(option) ? cases.some(option.value) : cases.none()
}

function getOrElseFn<T>(option: OptionType<T>, fallback: T): T {
  return isSome(option) ? option.value : fallback
}

// ---------------------------------------------------------------------------
// Box con API fluent
// ---------------------------------------------------------------------------

/**
 * Option con API fluent (metodi chainabili).
 */
export interface OptionBox<T> {
  readonly _tag: 'Some' | 'None'
  readonly isSome: boolean
  readonly isNone: boolean
  map<U>(fn: (value: T) => U): OptionBox<U>
  bind<U>(fn: (value: T) => OptionBox<U>): OptionBox<U>
  match<U>(cases: { some: (v: T) => U; none: () => U }): U
  getOrElse(fallback: T): T
  /**
   * Converte Option in Result: Some → Ok, None → Fail con l'errore dato.
   *
   * @example
   * ```ts
   * Option.none().toResult('value is missing')
   * // Result.fail('value is missing')
   * ```
   */
  toResult(error: MonadicErrorType | string): ReturnType<typeof Result.ok> | ReturnType<typeof Result.fail>
  /** Unwrap al tagged union puro */
  unwrap(): OptionType<T>
}

function box<T>(option: OptionType<T>): OptionBox<T> {
  const self: OptionBox<T> = {
    _tag: option._tag,
    isSome: isSome(option),
    isNone: isNone(option),
    map: <U>(fn: (value: T) => U) => box(mapFn(option, fn)),
    bind: <U>(fn: (value: T) => OptionBox<U>) =>
      isSome(option) ? fn(option.value) : box(mkNone<U>()),
    match: <U>(cases: { some: (v: T) => U; none: () => U }) => matchFn(option, cases),
    getOrElse: (fallback: T) => getOrElseFn(option, fallback),
    toResult: (error: MonadicErrorType | string) =>
      isSome(option) ? Result.ok(option.value) : Result.fail(error),
    unwrap: () => option,
  }
  return self
}

// ---------------------------------------------------------------------------
// Namespace pubblico
// ---------------------------------------------------------------------------

/**
 * Namespace Option — entry point per creare e manipolare valori opzionali.
 *
 * @example
 * ```ts
 * import { Option } from '@monadic/core'
 *
 * const name = Option.from(user?.profile?.name)
 *   .map(n => n.trim())
 *   .getOrElse('Anonymous')
 * ```
 */
export const Option = {
  /**
   * Crea un Option Some con il valore dato.
   * @example `Option.some(42)`
   */
  some: <T>(value: T): OptionBox<T> => box(mkSome(value)),

  /**
   * Crea un Option None.
   * @example `Option.none<string>()`
   */
  none: <T = never>(): OptionBox<T> => box(mkNone<T>()),

  /**
   * Converte un valore nullable in Option: `null`/`undefined` → None, altrimenti Some.
   *
   * @example
   * ```ts
   * Option.from(null)        // None
   * Option.from('hello')     // Some('hello')
   * Option.from(user?.name)  // Some o None
   * ```
   */
  from: <T>(value: T | null | undefined): OptionBox<NonNullable<T>> =>
    value != null ? box(mkSome(value as NonNullable<T>)) : box(mkNone<NonNullable<T>>()),

  /** Funzioni standalone per uso funzionale */
  fn: { isSome, isNone, map: mapFn, bind: bindFn, match: matchFn, getOrElse: getOrElseFn },
} as const
