import { MonadicError, type MonadicError as MonadicErrorType } from './error.js'

// ---------------------------------------------------------------------------
// Tagged union
// ---------------------------------------------------------------------------

/** Variante Ok di Result */
export interface Ok<T> {
  readonly _tag: 'Ok'
  readonly value: T
}

/** Variante Fail di Result */
export interface Fail<E> {
  readonly _tag: 'Fail'
  readonly error: E
}

/**
 * Result monadico — rappresenta il successo (`Ok`) o il fallimento (`Fail`)
 * di un'operazione, senza mai lanciare eccezioni.
 *
 * @example
 * ```ts
 * import { Result } from '@monadic/core'
 *
 * const r = Result.ok(42).map(n => n * 2)
 * r.match({ ok: v => console.log(v), fail: e => console.error(e) })
 * ```
 */
export type Result<T, E = MonadicErrorType> = Ok<T> | Fail<E>

// ---------------------------------------------------------------------------
// Helpers interni
// ---------------------------------------------------------------------------

function mkOk<T>(value: T): Result<T, never> {
  return { _tag: 'Ok', value }
}

function mkFail<E>(error: E): Result<never, E> {
  return { _tag: 'Fail', error }
}

// ---------------------------------------------------------------------------
// Guardie
// ---------------------------------------------------------------------------

/**
 * Type guard: restituisce `true` se il Result è Ok.
 *
 * @example
 * ```ts
 * if (isOk(result)) console.log(result.value)
 * ```
 */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result._tag === 'Ok'
}

/**
 * Type guard: restituisce `true` se il Result è Fail.
 *
 * @example
 * ```ts
 * if (isFail(result)) console.log(result.error)
 * ```
 */
export function isFail<T, E>(result: Result<T, E>): result is Fail<E> {
  return result._tag === 'Fail'
}

// ---------------------------------------------------------------------------
// Costruttori
// ---------------------------------------------------------------------------

/**
 * Crea un Result Ok con il valore dato.
 *
 * @example
 * ```ts
 * const r = Result.ok(42)   // Result<number, never>
 * ```
 */
function ok<T>(value: T): Result<T, never> {
  return mkOk(value)
}

/**
 * Crea un Result Fail. Accetta un MonadicError o una stringa (convertita automaticamente).
 *
 * @example
 * ```ts
 * const r = Result.fail('not found')
 * const r2 = Result.fail(MonadicError.notFound('User'))
 * ```
 */
function fail<E = MonadicErrorType>(error: E | string): Result<never, E extends string ? MonadicErrorType : E> {
  if (typeof error === 'string') {
    return mkFail(MonadicError.create(error)) as Result<never, E extends string ? MonadicErrorType : E>
  }
  return mkFail(error) as Result<never, E extends string ? MonadicErrorType : E>
}

/**
 * Esegue `fn` in modo sicuro e restituisce `Ok(valore)` o `Fail(errore)`.
 *
 * @example
 * ```ts
 * const r = Result.try(() => JSON.parse('{"a":1}'))
 * ```
 */
function tryFn<T>(fn: () => T): Result<T, MonadicErrorType> {
  try {
    return mkOk(fn())
  } catch (e) {
    return mkFail(MonadicError.fromError(e))
  }
}

/**
 * Versione asincrona di `Result.try`.
 *
 * @example
 * ```ts
 * const r = await Result.tryAsync(() => fetch('/api').then(r => r.json()))
 * ```
 */
async function tryAsync<T>(fn: () => Promise<T>): Promise<Result<T, MonadicErrorType>> {
  try {
    return mkOk(await fn())
  } catch (e) {
    return mkFail(MonadicError.fromError(e))
  }
}

// ---------------------------------------------------------------------------
// Trasformazioni
// ---------------------------------------------------------------------------

/**
 * Applica `fn` al valore di Ok. **Solo per operazioni infallibili.**
 * Se la funzione può lanciare, usa `bind` con `Result.try` al suo interno.
 *
 * @example
 * ```ts
 * Result.ok(2).map(n => n * 3)  // Ok(6)
 * Result.fail('e').map(n => n)   // Fail('e')  — fn non viene chiamata
 * ```
 */
export function map<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return isOk(result) ? mkOk(fn(result.value)) : result
}

/**
 * Applica `fn` al valore di Ok, dove `fn` restituisce un nuovo Result.
 * Equivale a `flatMap` / `chain`.
 *
 * @example
 * ```ts
 * Result.ok(2).bind(n => n > 0 ? Result.ok(n) : Result.fail('negative'))
 * ```
 */
export function bind<T, U, E>(result: Result<T, E>, fn: (value: T) => Result<U, E>): Result<U, E> {
  return isOk(result) ? fn(result.value) : result
}

/**
 * Come `bind`, ma per funzioni che restituiscono `Promise<Result>`.
 *
 * @example
 * ```ts
 * await bindAsync(Result.ok(1), async n => Result.ok(n + 1))
 * ```
 */
export async function bindAsync<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Promise<Result<U, E>>,
): Promise<Result<U, E>> {
  return isOk(result) ? fn(result.value) : result
}

/**
 * Trasforma l'errore di un Fail, lasciando Ok invariato.
 *
 * @example
 * ```ts
 * Result.fail(err).mapError(e => ({ ...e, code: 'CUSTOM' }))
 * ```
 */
export function mapError<T, E>(result: Result<T, E>, fn: (error: E) => E): Result<T, E> {
  return isFail(result) ? mkFail(fn(result.error)) : result
}

// ---------------------------------------------------------------------------
// Terminazione
// ---------------------------------------------------------------------------

/**
 * Pattern matching esaustivo su Ok / Fail.
 *
 * @example
 * ```ts
 * result.match({
 *   ok:   v => `Got ${v}`,
 *   fail: e => `Error: ${e.message}`
 * })
 * ```
 */
export function match<T, E, U>(result: Result<T, E>, cases: { ok: (v: T) => U; fail: (e: E) => U }): U {
  return isOk(result) ? cases.ok(result.value) : cases.fail(result.error)
}

/**
 * Restituisce il valore di Ok oppure il `fallback` se Fail.
 *
 * @example
 * ```ts
 * Result.fail('err').getOrElse(0)  // 0
 * Result.ok(42).getOrElse(0)       // 42
 * ```
 */
export function getOrElse<T, E>(result: Result<T, E>, fallback: T): T {
  return isOk(result) ? result.value : fallback
}

/**
 * Restituisce il valore di Ok oppure lancia un errore.
 * **Unico punto della libreria dove viene lanciata un'eccezione.**
 *
 * @example
 * ```ts
 * Result.ok(42).getOrThrow()  // 42
 * Result.fail('boom').getOrThrow()  // throws Error('boom')
 * ```
 */
export function getOrThrow<T, E>(result: Result<T, E>): T {
  if (isOk(result)) return result.value
  const err = result.error
  if (err instanceof Error) throw err
  if (typeof err === 'object' && err !== null && 'message' in err) {
    throw new Error((err as { message: string }).message)
  }
  throw new Error(String(err))
}

// ---------------------------------------------------------------------------
// Combinatori
// ---------------------------------------------------------------------------

type ExtractOk<R> = R extends Result<infer T, unknown> ? T : never
type ExtractErr<R> = R extends Result<unknown, infer E> ? E : never

/**
 * Combina un array di Result in un singolo Result contenente un tuple dei valori.
 * Fallisce al primo Fail incontrato.
 *
 * @example
 * ```ts
 * const r = Result.combine(Result.ok(1), Result.ok('a'))
 * // Result<[number, string]>
 * ```
 */
function combine<R extends Result<unknown, unknown>[]>(
  ...results: [...R]
): Result<{ [K in keyof R]: ExtractOk<R[K]> }, ExtractErr<R[number]>> {
  const values: unknown[] = []
  for (const r of results) {
    if (isFail(r)) return r as Result<never, ExtractErr<R[number]>>
    values.push((r as Ok<unknown>).value)
  }
  return mkOk(values) as Result<{ [K in keyof R]: ExtractOk<R[K]> }, ExtractErr<R[number]>>
}

/**
 * Partiziona un array di Result in successi e fallimenti.
 *
 * @example
 * ```ts
 * const { successes, failures } = Result.partition([Result.ok(1), Result.fail('x')])
 * ```
 */
function partition<T, E = MonadicErrorType>(
  results: Result<T, E>[],
): { successes: T[]; failures: E[] } {
  const successes: T[] = []
  const failures: E[] = []
  for (const r of results) {
    if (isOk(r)) successes.push(r.value)
    else failures.push(r.error)
  }
  return { successes, failures }
}

// ---------------------------------------------------------------------------
// Oggetto wrapper con metodi fluent
// ---------------------------------------------------------------------------

/**
 * Result con API fluent (metodi chainabili).
 * Creato tramite `Result.ok()`, `Result.fail()`, etc.
 */
export interface ResultBox<T, E = MonadicErrorType> {
  readonly _tag: 'Ok' | 'Fail'
  readonly value: T | undefined
  readonly error: E | undefined
  readonly isOk: boolean
  readonly isFail: boolean
  map<U>(fn: (value: T) => U): ResultBox<U, E>
  bind<U>(fn: (value: T) => ResultBox<U, E>): ResultBox<U, E>
  bindAsync<U>(fn: (value: T) => Promise<ResultBox<U, E>>): Promise<ResultBox<U, E>>
  mapError(fn: (error: E) => E): ResultBox<T, E>
  match<U>(cases: { ok: (v: T) => U; fail: (e: E) => U }): U
  getOrElse(fallback: T): T
  getOrThrow(): T
  /** Unwrap al tagged union puro (per interop con funzioni standalone) */
  unwrap(): Result<T, E>
}

function box<T, E>(result: Result<T, E>): ResultBox<T, E> {
  const self: ResultBox<T, E> = {
    _tag: result._tag,
    value: isOk(result) ? result.value : undefined,
    error: isFail(result) ? result.error : undefined,
    isOk: isOk(result),
    isFail: isFail(result),
    map: <U>(fn: (value: T) => U) => box(map(result, fn)),
    bind: <U>(fn: (value: T) => ResultBox<U, E>) =>
      isOk(result) ? fn(result.value) : box(result as unknown as Result<U, E>),
    bindAsync: async <U>(fn: (value: T) => Promise<ResultBox<U, E>>) =>
      isOk(result) ? fn(result.value) : box(result as unknown as Result<U, E>),
    mapError: (fn: (error: E) => E) => box(mapError(result, fn)),
    match: <U>(cases: { ok: (v: T) => U; fail: (e: E) => U }) => match(result, cases),
    getOrElse: (fallback: T) => getOrElse(result, fallback),
    getOrThrow: () => getOrThrow(result),
    unwrap: () => result,
  }
  return self
}

// ---------------------------------------------------------------------------
// Namespace pubblico
// ---------------------------------------------------------------------------

/**
 * Namespace Result — entry point per creare e manipolare valori Result.
 *
 * @example
 * ```ts
 * import { Result } from '@monadic/core'
 *
 * const r = Result.ok(42)
 *   .map(n => n * 2)
 *   .bind(n => n > 0 ? Result.ok(n) : Result.fail('negative'))
 *
 * r.match({
 *   ok: v => console.log(v),
 *   fail: e => console.error(e.message)
 * })
 * ```
 */
export const Result = {
  /**
   * Crea un Result Ok con il valore dato.
   * @example `Result.ok(42)`
   */
  ok: <T>(value: T): ResultBox<T, never> => box(ok(value)),

  /**
   * Crea un Result Fail.
   * @example `Result.fail('not found')`
   */
  fail: <T = never, E = MonadicErrorType>(error: E | string): ResultBox<T, E extends string ? MonadicErrorType : E> =>
    box(fail(error)) as ResultBox<T, E extends string ? MonadicErrorType : E>,

  /**
   * Esegue fn in modo sicuro, catturando eccezioni.
   * @example `Result.try(() => JSON.parse(input))`
   */
  try: <T>(fn: () => T): ResultBox<T, MonadicErrorType> => box(tryFn(fn)),

  /**
   * Versione asincrona di try.
   * @example `await Result.tryAsync(() => fetch(url).then(r => r.json()))`
   */
  tryAsync: async <T>(fn: () => Promise<T>): Promise<ResultBox<T, MonadicErrorType>> => {
    const r = await tryAsync(fn)
    return box(r)
  },

  combine: <R extends ResultBox<unknown, unknown>[]>(...results: [...R]) => {
    const raw = results.map(r => r.unwrap())
    const combined = combine(...raw)
    return box(combined) as ResultBox<
      { [K in keyof R]: R[K] extends ResultBox<infer T, unknown> ? T : never },
      R[number] extends ResultBox<unknown, infer E> ? E : never
    >
  },

  partition: <T, E = MonadicErrorType>(results: ResultBox<T, E>[]) => {
    const raw = results.map(r => r.unwrap())
    return partition<T, E>(raw)
  },

  // Funzioni standalone per uso funzionale (senza box)
  fn: { ok, fail: fail, try: tryFn, tryAsync, map, bind, bindAsync, mapError, match, getOrElse, getOrThrow, combine, partition, isOk, isFail },
} as const
