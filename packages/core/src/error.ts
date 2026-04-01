/**
 * Enum dei tipi di errore supportati da MonadicError.
 *
 * @example
 * ```ts
 * import { ErrorType } from '@monadic/core'
 * const t = ErrorType.Validation
 * ```
 */
export enum ErrorType {
  Validation = 'Validation',
  NotFound = 'NotFound',
  Conflict = 'Conflict',
  Exception = 'Exception',
  Timeout = 'Timeout',
  Unauthorized = 'Unauthorized',
}

/**
 * Errore strutturato usato da Result e Option.
 *
 * @example
 * ```ts
 * import { MonadicError } from '@monadic/core'
 * const err = MonadicError.create('something went wrong', 'APP_ERROR')
 * console.log(err.message) // "something went wrong"
 * ```
 */
export interface MonadicError {
  readonly code: string
  readonly message: string
  readonly type: ErrorType
  readonly cause?: unknown
  readonly metadata?: Record<string, unknown>
}

/**
 * Crea un MonadicError generico di tipo Exception.
 *
 * @example
 * ```ts
 * const err = MonadicError.create('oops')
 * // { code: 'EXCEPTION', message: 'oops', type: ErrorType.Exception }
 * ```
 */
function create(message: string, code?: string): MonadicError {
  return {
    code: code ?? 'EXCEPTION',
    message,
    type: ErrorType.Exception,
  }
}

/**
 * Converte un valore `unknown` (tipicamente un `catch` error) in MonadicError.
 *
 * @example
 * ```ts
 * try { throw new Error('boom') } catch (e) {
 *   const err = MonadicError.fromError(e)
 *   // err.message === 'boom', err.cause === e
 * }
 * ```
 */
function fromError(err: unknown): MonadicError {
  if (isMonadicError(err)) return err
  if (err instanceof Error) {
    return {
      code: 'EXCEPTION',
      message: err.message,
      type: ErrorType.Exception,
      cause: err,
    }
  }
  return {
    code: 'EXCEPTION',
    message: String(err),
    type: ErrorType.Exception,
    cause: err,
  }
}

/**
 * Crea un errore di validazione.
 *
 * @example
 * ```ts
 * const err = MonadicError.validation('email is required')
 * // err.type === ErrorType.Validation
 * ```
 */
function validation(message: string): MonadicError {
  return { code: 'VALIDATION_ERROR', message, type: ErrorType.Validation }
}

/**
 * Crea un errore NotFound.
 *
 * @example
 * ```ts
 * const err = MonadicError.notFound('User')
 * // err.message === 'User not found'
 * ```
 */
function notFound(resource: string): MonadicError {
  return {
    code: 'NOT_FOUND',
    message: `${resource} not found`,
    type: ErrorType.NotFound,
  }
}

/** Type guard per MonadicError */
function isMonadicError(value: unknown): value is MonadicError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value &&
    'type' in value
  )
}

/**
 * Namespace con factory helpers per creare istanze di MonadicError.
 */
export const MonadicError = {
  create,
  fromError,
  validation,
  notFound,
  isMonadicError,
} as const
