# packages-core

> Monorepo TypeScript dell'ecosistema [MonadicSharp](https://github.com/Danny4897/MonadicSharp) — librerie funzionali per il runtime JS/TS.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Cos'è

`packages-core` contiene i package npm che portano la filosofia Railway-Oriented Programming di MonadicSharp (C#) nel mondo TypeScript. Non sono wrapper del backend — sono librerie autonome, idiomatiche TS, con la stessa semantica.

## Packages

| Package | Versione | Descrizione |
|---------|----------|-------------|
| [`@monadic/core`](./packages/core/) | 0.1.0 | Result, Option, pipe, trySync/tryAsync, MonadicError |

## Quick Start

```bash
# Clona
git clone https://github.com/Danny4897/packages-core.git
cd packages-core

# Installa dipendenze
cd packages/core
npm install

# Test
npm test

# Build
npm run build

# Type-check
npm run lint
```

## Struttura

```
packages-core/
├── packages/
│   └── core/          # @monadic/core — ROP base
│       ├── src/       # Sorgenti TypeScript
│       ├── tests/     # Test (Vitest)
│       └── dist/      # Output build (ESM + CJS + d.ts)
└── README.md
```

## Principi

- **Zero dipendenze runtime** — ogni package è autosufficiente
- **Tree-shakeable** — ESM puro, importa solo ciò che usi
- **TypeScript strict** — nessun `any`, inferenza completa
- **Nessun `throw`** — gli errori viaggiano nei tipi, non nello stack
- **Compatibilità** — Node.js 18+, Deno, Bun, browser moderni

## Ecosistema MonadicSharp

| Progetto | Linguaggio | Descrizione |
|----------|------------|-------------|
| [MonadicSharp](https://github.com/Danny4897/MonadicSharp) | C# | Libreria ROP originale — Result, Option, Error types |
| **packages-core** | TypeScript | Port TS idiomatico (questa repo) |

## Sviluppo

```bash
# Eseguire i test con watch mode
cd packages/core
npm run test:watch

# Build
npm run build

# Type-check senza emettere file
npm run lint
```

### Aggiungere un nuovo package

```bash
mkdir -p packages/nome-package/src
# Seguire la struttura di packages/core come template
```

## License

MIT
