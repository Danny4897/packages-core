import type { MonadicError as MonadicErrorType } from './error.js'
import { Result } from './result.js'
import type { ResultBox } from './result.js'

/**
 * Esegue una funzione sincrona e cattura eventuali eccezioni in un Result.
 *
 * @example
 * ```ts
 * import { trySync } from '@monadic/core'
 *
 * const parsed = trySync(() => JSON.parse('{"a":1}'))
 * // Ok({ a: 1 })
 *
 * const failed = trySync(() => JSON.parse('invalid'))
 * // Fail(MonadicError)
 * ```
 */
export function trySync<T>(fn: () => T): ResultBox<T, MonadicErrorType> {
  return Result.try(fn)
}

/**
 * Esegue una funzione asincrona e cattura eventuali eccezioni in un Result.
 *
 * @example
 * ```ts
 * import { tryAsync } from '@monadic/core'
 *
 * const data = await tryAsync(() => fetch('/api').then(r => r.json()))
 * data.match({
 *   ok:   d => console.log(d),
 *   fail: e => console.error(e.message)
 * })
 * ```
 */
export async function tryAsync<T>(fn: () => Promise<T>): Promise<ResultBox<T, MonadicErrorType>> {
  return Result.tryAsync(fn)
}
