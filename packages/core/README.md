# @monadic/core

> Railway-Oriented Programming for TypeScript — Result, Option, pipe. Zero dependencies.

[![npm](https://img.shields.io/npm/v/@monadic/core)](https://www.npmjs.com/package/@monadic/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

TypeScript port of [MonadicSharp](https://github.com/Danny4897/MonadicSharp)'s core ROP (Railway-Oriented Programming) library. Autonomous, idiomatic TypeScript — not a C# wrapper.

## Install

```bash
npm i @monadic/core
```

## Why not try/catch?

```typescript
// ❌ Traditional — invisible failure paths, no type safety
function getUser(id: string): User {
  const res = fetch(`/api/users/${id}`)  // can throw
  const data = res.json()                // can throw
  return validateUser(data)              // can throw — who knows?
}

// ✅ Monadic — every failure is visible, typed, composable
function getUser(id: string): Promise<ResultBox<User>> {
  return pipe(
    id,
    id  => tryAsync(() => fetch(`/api/users/${id}`).then(r => r.json())),
    r   => r.bind(validateUser),
  )
}
```

With `Result`, the return type **tells the truth**: this function can fail, and here's how you handle it. No hidden `throw`, no `try/catch` guesswork.

## Quick Start

```typescript
import { Result, Option, pipe, trySync, tryAsync, MonadicError, ErrorType } from '@monadic/core'
```

### Result — success or failure, explicitly

```typescript
// Create
const ok = Result.ok(42)
const fail = Result.fail('something went wrong')
const safe = Result.try(() => JSON.parse(input))

// Transform (chainable)
const doubled = Result.ok(21)
  .map(n => n * 2)                          // Ok(42)
  .bind(n => n > 0 ? Result.ok(n) : Result.fail('negative'))
  .mapError(e => ({ ...e, code: 'CUSTOM' }))

// Consume
doubled.match({
  ok:   value => console.log('Got:', value),
  fail: error => console.error('Error:', error.message),
})

const value = doubled.getOrElse(0)  // 42 or fallback
```

### Option — presence or absence, no null

```typescript
const name = Option.from(user?.profile?.name)
  .map(n => n.trim())
  .getOrElse('Anonymous')

// Convert to Result when you need error context
const result = Option.from(config.apiKey)
  .toResult('API key is required')
```

### pipe — compose transformations

```typescript
const result = pipe(
  ' hello world ',
  s => s.trim(),
  s => s.toUpperCase(),
  s => s.split(' '),
)
// ['HELLO', 'WORLD']
```

### trySync / tryAsync — safe wrappers

```typescript
const parsed = trySync(() => JSON.parse(rawInput))
// Result<unknown> — Ok or Fail, never throws

const data = await tryAsync(() => fetch('/api').then(r => r.json()))
// Result<unknown> — async, still safe
```

## Async Pipeline Example

```typescript
import { Result, pipe, tryAsync } from '@monadic/core'

async function getUser(userId: string) {
  return pipe(
    userId,
    id  => tryAsync(() => fetch(`/api/users/${id}`).then(r => r.json())),
    r   => r.bind(data => validateUser(data)),
    r   => r.map(user => ({ ...user, displayName: user.name.trim() })),
  )
}

const result = await getUser('123')
result.match({
  ok:   user  => console.log('User:', user.displayName),
  fail: error => console.error(`[${error.code}] ${error.message}`),
})
```

## Form Validation Example

```typescript
import { Result, MonadicError } from '@monadic/core'

function validateEmail(email: string) {
  return email.includes('@')
    ? Result.ok(email)
    : Result.fail(MonadicError.validation('Invalid email'))
}

function validateAge(age: number) {
  return age >= 18
    ? Result.ok(age)
    : Result.fail(MonadicError.validation('Must be 18+'))
}

const form = Result.combine(
  validateEmail('user@example.com'),
  validateAge(25),
)

form.match({
  ok:   ([email, age]) => console.log(`Valid: ${email}, ${age}`),
  fail: error => console.error(error.message),
})
```

## Error Types

```typescript
import { MonadicError, ErrorType } from '@monadic/core'

MonadicError.create('something broke')           // generic Exception
MonadicError.create('oops', 'CUSTOM_CODE')       // custom code
MonadicError.validation('email required')         // Validation type
MonadicError.notFound('User')                     // "User not found"
MonadicError.fromError(caughtError)               // wrap unknown errors
```

Available `ErrorType` values: `Validation`, `NotFound`, `Conflict`, `Exception`, `Timeout`, `Unauthorized`.

## API Reference

### `Result`

| Method | Description |
|--------|-------------|
| `Result.ok(value)` | Create a successful Result |
| `Result.fail(error)` | Create a failed Result |
| `Result.try(fn)` | Execute fn, catch exceptions into Fail |
| `Result.tryAsync(fn)` | Async version of try |
| `Result.combine(...results)` | Combine multiple Results into a tuple |
| `Result.partition(results)` | Split into successes and failures |
| `.map(fn)` | Transform Ok value (**infallible fn only**) |
| `.bind(fn)` | Chain with fn returning Result |
| `.bindAsync(fn)` | Async bind |
| `.mapError(fn)` | Transform Fail error |
| `.match({ ok, fail })` | Pattern match |
| `.getOrElse(fallback)` | Unwrap or use fallback |
| `.getOrThrow()` | Unwrap or throw |

### `Option`

| Method | Description |
|--------|-------------|
| `Option.some(value)` | Create a present Option |
| `Option.none()` | Create an absent Option |
| `Option.from(nullable)` | Convert null/undefined to None |
| `.map(fn)` | Transform Some value |
| `.bind(fn)` | Chain with fn returning Option |
| `.match({ some, none })` | Pattern match |
| `.getOrElse(fallback)` | Unwrap or use fallback |
| `.toResult(error)` | Convert to Result |

### `pipe(value, ...fns)`

Compose up to 10 functions with full type inference.

### `trySync(fn)` / `tryAsync(fn)`

Wrap throwable functions into Result.

## Compatibility

- Node.js 18+
- Deno
- Bun
- Modern browsers (ESM)

## Related

- [MonadicSharp](https://github.com/Danny4897/MonadicSharp) — The original C# ROP library

## License

MIT
