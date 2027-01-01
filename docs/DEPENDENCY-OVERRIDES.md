# Dependency Overrides

All overrides live in `pnpm-workspace.yaml` (`overrides:`). Security overrides
use selector form (`'pkg@vulnerableRange': 'patched'`) so they rewrite only
vulnerable resolutions and become inert once every parent ships the fix.
Never add plain override keys to `package.json`.

| override | kind | fixes | exit condition |
| :--- | :--- | :--- | :--- |
| `'brace-expansion@>=3.0.0 <5.1.4': 5.1.4` | security (selector) | Dependabot brace-expansion advisories (`>=3.0.0 <5.1.4`) | delete when `pnpm audit` stays clean after removal |
| `'linkify-it@<=5.0.1': 5.0.2` | security (selector) | Dependabot linkify-it advisory (`<=5.0.1`) | delete when `pnpm audit` stays clean after removal |
| `'markdown-it@>=14.0.0 <15.0.3': 15.0.3` | security (selector) | Dependabot markdown-it advisories (`>=14.0.0 <15.0.3`) | delete when `pnpm audit` stays clean after removal |
| `'postcss@<=8.5.22': 8.5.23` | security (selector) | Dependabot postcss advisories (`<=8.5.17`, `<=8.5.22`) | delete when `pnpm audit` stays clean after removal |
| `'sharp@<0.35.6': 0.35.6` | security (selector) | Dependabot sharp advisories (`<0.35.6`, libheif GHSA-g89c-p67h-r497 / GHSA-2jg2-4ch7-h545 and subsequent fixes) | delete when `pnpm audit` stays clean after removal |
| `'source-map-js@>=1.0.0 <1.3.0': 1.3.0` | security (selector) | Dependabot source-map-js advisory (`>=1.0.0 <1.3.0`) | delete when `pnpm audit` stays clean after removal |
| `'undici@>=7.0.0 <7.30.5': 7.30.5` | security (selector) | Dependabot undici 7.x advisories (`>=7.0.0 <7.30.5`) | delete when `pnpm audit` stays clean after removal |
| `esbuild: 0.28.1` | graph alignment (migrated from package.json) | keeps single esbuild instance aligned with vite toolchain | bump together with the vite toolchain |
| `picomatch: '>=4.0.4'` | legacy security (migrated from package.json) | historical picomatch advisory | convert to selector or delete once parents require patched range natively |
| `vite: 8.1.7` | graph alignment (migrated from package.json) | single-instance vite dedupe aligned with direct devDependency | bump together with the direct `vite` devDependency |

Only `@nexartis/*` is kept in `minimumReleaseAgeExclude` in
`pnpm-workspace.yaml` (first-party publishes from our own CI). All expired
third-party `minimumReleaseAgeExclude` entries (`@vitest/mocker`,
`brace-expansion`, `linkify-it`, `markdown-it`, `postcss`, `sharp`,
`source-map-js`, `undici`, `vite`, `vitest`) were removed in PR #147 because
all locked dependencies clear the 7-day supply-chain quarantine
(`minimumReleaseAge: 10080`) cleanly online. Only add a third-party package to
`minimumReleaseAgeExclude` temporarily during an emergency security patch that
is still under 7 days old, and remove it once the patched version ages past the
quarantine window.

## typedoc-site (standalone project — exception)

`typedoc-site/` is a STANDALONE pnpm project (own `pnpm-lock.yaml`, installed
with `pnpm install --ignore-workspace`; a plain `pnpm install` inside it walks
up and silently installs the ROOT project instead — measured 2026-09-10). Root
`pnpm-workspace.yaml` overrides therefore never reach it, and its selector
overrides live in `typedoc-site/package.json` `pnpm.overrides` — the only
config surface a standalone project has. Selector form and every other rule
above still bind.

| override | kind | fixes | exit condition |
| :--- | :--- | :--- | :--- |
| `'sharp@<0.35.6': 0.35.6` | security (selector) | Dependabot sharp advisories (`<0.35.6`) on `typedoc-site/pnpm-lock.yaml` | delete when `pnpm audit` stays clean after removal |
| `'source-map-js@>=1.0.0 <1.3.0': 1.3.0` | security (selector) | Dependabot source-map-js advisory (`>=1.0.0 <1.3.0`) on `typedoc-site/pnpm-lock.yaml` | delete when `pnpm audit` stays clean after removal |
| `'undici@>=7.0.0 <7.30.5': 7.30.5` | security (selector) | Dependabot undici 7.x advisories (`>=7.0.0 <7.30.5`) | delete when `pnpm audit` stays clean after removal |
| `'vite@>=7.0.0 <7.3.8': 7.3.8` | security (selector) | Dependabot vite 7.x advisories (`>=7.0.0 <7.3.8`) on `typedoc-site/pnpm-lock.yaml` | delete when `pnpm audit` stays clean after removal |
| `'postcss@<=8.5.22': 8.5.23` | security (selector) | Dependabot postcss advisory (`<=8.5.22`) | delete when `pnpm audit` stays clean after removal |
| `'nanoid@<3.3.18': 3.3.18` | security (selector) | nanoid 3.3.16 high (transitive via postcss), surfaced by the isolated typedoc-site audit 2026-09-10 | delete when `pnpm audit` stays clean after removal |
| `'ws@>=8.0.0 <8.23.4': '^8.23.4'` | security (selector) | Dependabot `ws` advisories (GHSA-25qv-j4h4-x525, GHSA-w7p6-25gg-jppr, `>=8.0.0 <8.23.4`) on `typedoc-site/pnpm-lock.yaml`; bounded to `^8.23.4` (`8.x`) | delete when `pnpm audit` stays clean after removal |

The 7 stale third-party `minimumReleaseAgeExclude` entries in
`typedoc-site/package.json` (`@vitest/mocker`, `postcss`, `sharp`,
`source-map-js`, `undici`, `vite`, `vitest`) have been removed because all
locked dependencies clear the 7-day quarantine cleanly online.
