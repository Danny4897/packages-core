/**
 * @monadic/core — Railway-Oriented Programming for TypeScript
 *
 * Result, Option, pipe. Zero dependencies.
 *
 * @example
 * ```ts
 * import { Result, Option, pipe, trySync, tryAsync, MonadicError, ErrorType } from '@monadic/core'
 * ```
 *
 * @packageDocumentation
 */

export { MonadicError, ErrorType } from './error.js'
export type { MonadicError as MonadicErrorType } from './error.js'

export { Result } from './result.js'
export type { ResultBox, Ok, Fail } from './result.js'

export { Option } from './option.js'
export type { OptionBox, Some, None, OptionType } from './option.js'

export { trySync, tryAsync } from './try.js'

export { pipe } from './pipe.js'
