# Changelog

All notable changes to the Homeport SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Pre-rebrand history for the predecessor package `@nexartis/nexartis-nanda-node-sdk` (≤ 1.3.0) is archived in [`CHANGELOG.pre-homeport.md`](./CHANGELOG.pre-homeport.md).

## [1.4.0](https://github.com/Nexartis/homeport-sdk/compare/v1.3.0...v1.4.0) (2026-12-27)


### Features

* support standard A2A discovery and task handling ([#142](https://github.com/Nexartis/homeport-sdk/issues/142)) ([02fd0db](https://github.com/Nexartis/homeport-sdk/commit/02fd0db1f54d224f83c220b30901cae98cdde926))

## [1.3.0](https://github.com/Nexartis/homeport-sdk/compare/v1.2.17...v1.3.0) (2026-12-13)


### Features

* **site:** add GitHub Pages showcase for Homeport SDK ([#131](https://github.com/Nexartis/homeport-sdk/issues/131)) ([469413d](https://github.com/Nexartis/homeport-sdk/commit/469413d8984cc9d34fb13e24efbea05ba26d9577))


### Bug Fixes

* **site:** render searchAll as inline code ([#133](https://github.com/Nexartis/homeport-sdk/issues/133)) ([c437b4b](https://github.com/Nexartis/homeport-sdk/commit/c437b4bd88075561b7b332d5b672a6fae24cec48))

## [1.2.17](https://github.com/Nexartis/homeport-sdk/compare/v1.2.16...v1.2.17) (2026-10-17)


### Bug Fixes

* **license:** restore Apache-2.0 (revert erroneous proprietary relicensing) ([3efca77](https://github.com/Nexartis/homeport-sdk/commit/3efca7751ddef6580122f9df273ee15b7e071488))
* **license:** restore Apache-2.0 (revert erroneous proprietary relicensing) ([f55ec19](https://github.com/Nexartis/homeport-sdk/commit/f55ec19b6168f696235193606af6986e11bf3607))

## [1.2.16](https://github.com/Nexartis/homeport-sdk/compare/v1.2.15...v1.2.16) (2026-10-16)


### Bug Fixes

* **docs-deploy:** pin Cloudflare account_id in typedoc-site/wrangler.jsonc ([ff7866b](https://github.com/Nexartis/homeport-sdk/commit/ff7866bf99ee12314b5d408ce01199e4088be69d))
* **docs-deploy:** pin the Cloudflare account_id in typedoc-site/wrangler.jsonc so deploy-docs never needs the account-list API call (Workers-scoped token lacks Account Settings:Read) ([0214050](https://github.com/Nexartis/homeport-sdk/commit/021405044d95be56c1dc8280a67fab3189bf8dab))

## [1.2.15](https://github.com/Nexartis/homeport-sdk/compare/v1.2.14...v1.2.15) (2026-10-16)


### Bug Fixes

* **homeport-sdk:** circuit-breaker Infinity depth + license/version truth ([1098513](https://github.com/Nexartis/homeport-sdk/commit/10985131055d568f46aaab2ce09c3483eb710273))
* **homeport-sdk:** circuit-breaker Infinity depth + license/version truth ([366cafb](https://github.com/Nexartis/homeport-sdk/commit/366cafb72ac88cc78ccb5be102a2399aa108586d))

## [1.2.14](https://github.com/Nexartis/homeport-sdk/compare/v1.2.13...v1.2.14) (2026-10-11)


### Bug Fixes

* **ci:** install typedoc-site docs deps with --ignore-workspace so wrangler resolves at deploy ([755d509](https://github.com/Nexartis/homeport-sdk/commit/755d5097b277d11c5e5ab078082dd3ada1a7ba88))
* **ci:** install typedoc-site docs deps with --ignore-workspace so wrangler resolves at deploy ([90caad0](https://github.com/Nexartis/homeport-sdk/commit/90caad01c270f7727148ccf961035cc9eeac35d1))

## [1.2.13](https://github.com/Nexartis/homeport-sdk/compare/v1.2.12...v1.2.13) (2026-10-11)


### Bug Fixes

* **release-please:** pin include-component-in-tag=false so manifest mode keeps bare v tags (Codex P1 on [#113](https://github.com/Nexartis/homeport-sdk/issues/113)) ([15f1d88](https://github.com/Nexartis/homeport-sdk/commit/15f1d88c5b933d0bc62e81dba27dfc69ea413675))
* **sdk:** regenerate SDK_VERSION to 1.2.12 (release-please extra-files drift) ([180edb1](https://github.com/Nexartis/homeport-sdk/commit/180edb1d00f1b943ffac8c4b3d2d95d699db4816))
* **sdk:** regenerate SDK_VERSION to 1.2.12 (release-please extra-files updater did not fire; unblocks dev + [#108](https://github.com/Nexartis/homeport-sdk/issues/108) promote) ([6f5910c](https://github.com/Nexartis/homeport-sdk/commit/6f5910cbac1aa9cb8fbf90c4e1da35a5632be56f))

## [1.2.12](https://github.com/Nexartis/homeport-sdk/compare/v1.2.11...v1.2.12) (2026-10-11)


### Bug Fixes

* **sdk:** make the version-drift guard non-mutating — gen-version.mjs --check fails on drift instead of rewriting version.ts before the test asserts (P2 review finding) ([7872ad3](https://github.com/Nexartis/homeport-sdk/commit/7872ad32f8a081385e3e80523fc84d617065b87e))
* **sdk:** regenerate SDK_VERSION 1.2.11 + pretest guard for release-please version-file drift ([9924b2d](https://github.com/Nexartis/homeport-sdk/commit/9924b2d0ab920fa5e4c26fdfa312089750c2b3ae))
* **sdk:** regenerate SDK_VERSION 1.2.11 + pretest guard for release-please version-file drift ([8a0529e](https://github.com/Nexartis/homeport-sdk/commit/8a0529e06563e7305e829dd0eb26bde809ce999a))

## [1.2.11](https://github.com/Nexartis/homeport-sdk/compare/v1.2.10...v1.2.11) (2026-10-11)


### Bug Fixes

* **sdk:** regenerate SDK_VERSION to 1.2.10 (release-please version-file drift) ([6b4e2af](https://github.com/Nexartis/homeport-sdk/commit/6b4e2af60032c78c181a5346dbbf6e6ae305804c))
* **sdk:** regenerate SDK_VERSION to 1.2.10 (release-please version-file drift) ([7061e96](https://github.com/Nexartis/homeport-sdk/commit/7061e966a81c3cbc16809aa7590423154853d689))

## [1.2.10](https://github.com/Nexartis/homeport-sdk/compare/v1.2.9...v1.2.10) (2026-10-10)


### Bug Fixes

* **sdk:** regenerate SDK_VERSION constant to 1.2.9 ([a22bb54](https://github.com/Nexartis/homeport-sdk/commit/a22bb542cdc8a75542aad948441cc39ca9a665e7))
* **sdk:** regenerate SDK_VERSION constant to 1.2.9 (validate fix) ([4e44853](https://github.com/Nexartis/homeport-sdk/commit/4e448537c6137fd269dc85ceffd4fb12cad5b778))

## [1.2.9](https://github.com/Nexartis/homeport-sdk/compare/v1.2.8...v1.2.9) (2026-10-09)


### Bug Fixes

* **sdk:** address promote blockers on [#99](https://github.com/Nexartis/homeport-sdk/issues/99) ([baa13e6](https://github.com/Nexartis/homeport-sdk/commit/baa13e672003000dac794d4d19a2003beb10ed63))
* **sdk:** regenerate SDK_VERSION 1.2.8 for the promote ([7267827](https://github.com/Nexartis/homeport-sdk/commit/72678274fb89e9926cf15e198a0ecda9271f7df8))

## [1.2.8](https://github.com/Nexartis/homeport-sdk/compare/v1.2.7...v1.2.8) (2026-10-09)


### Bug Fixes

* **sdk:** regenerate SDK_VERSION from package.json (1.2.7) ([9f96501](https://github.com/Nexartis/homeport-sdk/commit/9f96501a7ac830a508e8f524984dfeaa386631fc))
* **sdk:** regenerate SDK_VERSION from package.json (1.2.7) — fixes version-sync test on the promote ([52d65ea](https://github.com/Nexartis/homeport-sdk/commit/52d65ea87a845e616e4920b81ebb027ccc6baab8))

## [1.2.7](https://github.com/Nexartis/homeport-sdk/compare/v1.2.6...v1.2.7) (2026-10-09)


### Bug Fixes

* **version:** regenerate SDK_VERSION 1.2.6 from package.json ([67cbb9a](https://github.com/Nexartis/homeport-sdk/commit/67cbb9aff1f80719c75a575e5c1d545150f3cd32))
* **version:** regenerate SDK_VERSION 1.2.6 from package.json ([ec7add8](https://github.com/Nexartis/homeport-sdk/commit/ec7add834e712a0cb14c8660a3e6fd6ba7623186))

## [1.2.6](https://github.com/Nexartis/homeport-sdk/compare/v1.2.5...v1.2.6) (2026-10-09)


### Bug Fixes

* **version:** regenerate SDK_VERSION from package.json (1.2.5) — clears version-drift test red ([c09056f](https://github.com/Nexartis/homeport-sdk/commit/c09056f7b221dba272eedcd5a2c41ecc15682949))


### Performance Improvements

* **ci:** cancel superseded license-context runs (concurrency) ([6dedfdc](https://github.com/Nexartis/homeport-sdk/commit/6dedfdccbdfad666afaeb6c2ef484cd954e0e3e7))
* **ci:** cancel superseded license-context runs (concurrency) ([196e989](https://github.com/Nexartis/homeport-sdk/commit/196e989dc64b7f6b7b393846fefe1d589f2ac111))

## [1.2.5](https://github.com/Nexartis/homeport-sdk/compare/v1.2.4...v1.2.5) (2026-10-05)


### Bug Fixes

* **license:** generated twin omits owner-only --verify-twins from --help (owner 4efd0034) ([b68c03a](https://github.com/Nexartis/homeport-sdk/commit/b68c03a4aae09e1e9020e3a4dc1d692406522cf6))
* **license:** re-stamp twin — hide owner-only --verify-twins from the twin help (codex P2 false door) + ignore the generated license-context workflow (a fixed YAML quote style reds prettier in singleQuote repos). ([fac7bc5](https://github.com/Nexartis/homeport-sdk/commit/fac7bc531597749df8b226c05cc5e7d3617c837f))

## [1.2.4](https://github.com/Nexartis/homeport-sdk/compare/v1.2.3...v1.2.4) (2026-09-11)


### Bug Fixes

* **deps:** clear all 8 typedoc-site Dependabot alerts + close the root-side sharp override residual (selector overrides on both surfaces) ([40b6d1b](https://github.com/Nexartis/homeport-sdk/commit/40b6d1b45e1fd21ed8e48734ced42fdcc54d2c32))
* **deps:** close the root-side sharp override residual — widen the selector 'sharp@&lt;0.35.0': 0.35.0 to 'sharp@&lt;0.35.4': 0.35.4. The old selector never rewrote the vulnerable 0.35.0-0.35.3 band (libheif GHSA-g89c-p67h-r497 / GHSA-2jg2-4ch7-h545, patched &gt;=0.35.4); sharp is absent from the root graph today so the pin is preemptive. Red/green proven in a scratch probe workspace: dep sharp@0.35.3 + old override resolves 0.35.3 with pnpm audit 1 high (GHSA-rgj7-g3m4-5g8c); new override resolves 0.35.4, audit clean. Root audit stays 0, frozen install green, vitest 215/215. The residual's vitest@4.1.10 half was already closed by [#74](https://github.com/Nexartis/homeport-sdk/issues/74) (root lockfile carries vitest@4.1.11). Lockfile twin (header-only) + DEPENDENCY-OVERRIDES.md registry rows updated in the same commit; stacks on PR [#76](https://github.com/Nexartis/homeport-sdk/issues/76) per one-PR law, closes the deep-merger punch-list homeport grooming residual. ([b33305f](https://github.com/Nexartis/homeport-sdk/commit/b33305f0e6ebcad86bfa8c6e0efb23c916361e62))
* **typedoc-site:** clear all 8 Dependabot alerts — selector overrides sharp 0.35.4 / undici 7.29.0 / postcss 8.5.23 / nanoid 3.3.18 in the standalone project's own package.json (root overrides never reach it; --ignore-workspace topology documented) + lockfile twin + overrides-registry rows; isolated audit 9 vulns (4 high) -&gt; 0; vitest 6/6 + playwright 3/3 + frozen install green; root lockfile byte-identical; closes the deep-merger punch-list homeport grooming row ([94d57f6](https://github.com/Nexartis/homeport-sdk/commit/94d57f6de0217edd691e8469ab11ef1e512b5d04))

## [1.2.3](https://github.com/Nexartis/homeport-sdk/compare/v1.2.2...v1.2.3) (2026-09-04)


### Bug Fixes

* install typedoc-site before test:e2e ([c523dfd](https://github.com/Nexartis/homeport-sdk/commit/c523dfd3ca8088e3fbc1c717c2f145023278aa18))
* make docs E2E self-contained ([5b1caa2](https://github.com/Nexartis/homeport-sdk/commit/5b1caa26a4d11a56a94c567e99140c077d34debd))

## [1.2.2](https://github.com/Nexartis/homeport-sdk/compare/v1.2.1...v1.2.2) (2026-08-24)


### Bug Fixes

* regenerate SDK_VERSION to 1.2.1 ([093275f](https://github.com/Nexartis/homeport-sdk/commit/093275f25b7837d7d3196cee62fcf8ff0c3ff915))
* regenerate SDK_VERSION to 1.2.1 ([3021a23](https://github.com/Nexartis/homeport-sdk/commit/3021a23237ff60e94c9380a58db63aa6017029e9))

## [1.2.1](https://github.com/Nexartis/homeport-sdk/compare/v1.2.0...v1.2.1) (2026-08-24)


### Bug Fixes

* **docs:** grant.delegationId; npm 11; retag v1.2.0 ([76ad56d](https://github.com/Nexartis/homeport-sdk/commit/76ad56d8c2bdc3593f578d285ae05d0487e28613))
* **docs:** grant.delegationId; npm 11; retag v1.2.0 ([2d1f678](https://github.com/Nexartis/homeport-sdk/commit/2d1f678d252b4e8edd54b4fd135007b527831447))

## [1.2.0](https://github.com/Nexartis/homeport-sdk/compare/v1.1.1...v1.2.0) (2026-08-22)


### Features

* compose Homeport A2A fields from authority-grant/1 ([d7808b3](https://github.com/Nexartis/homeport-sdk/commit/d7808b3be84b37a66cf0eafbe5b177c0f01ce630))
* Wave 2.4 compose Homeport A2A from authority-grant/1 ([1f26f30](https://github.com/Nexartis/homeport-sdk/commit/1f26f30c2f58b4ecd74d4a0f9eb14c1f16df8ac1))

## [1.1.1](https://github.com/Nexartis/homeport-sdk/compare/v1.1.0...v1.1.1) (2026-08-21)


### Bug Fixes

* align docs Node engine with Vite ([0bffc25](https://github.com/Nexartis/homeport-sdk/commit/0bffc25d17351711104d1222404c12f4f57095b8))
* align docs Node engine with Vite ([b5051a4](https://github.com/Nexartis/homeport-sdk/commit/b5051a491c1fb80b2e6ba929c5717479976b3cf7))
* **orchestration:** require PUH proof on delegation.grant ([a8ce251](https://github.com/Nexartis/homeport-sdk/commit/a8ce251a97c2a94db6e478c0380b6d83b82b6084))
* **orchestration:** require PUH proof on delegation.grant ([2aea4e0](https://github.com/Nexartis/homeport-sdk/commit/2aea4e02c397e98e0726997ffd4bc52648c8f535))

## [1.1.0] - 2026-08-13

### Added

- Visibility lifecycle, capability/MCP/pricing metadata, and trust-badge contracts (Set C / `#50`): `AgentVisibility`, `PricingDescriptor`, `CapabilityManifestEntry`, `McpMetadata`, `TrustBadge*` types; `trust.getBadges()`; `visibility` / `for_hire` search filters; signed AgentAddr passthrough on `RegisterAgentRequest`.
- Tag-from-`dev` publish path for `@nexartis/homeport-sdk`. `publish.yml` runs only on a `v*.*.*` tag that matches `package.json` version, refuses any other package name, and creates the GitHub Release for that tag. `release-please.yml` stays on nanda `prod` until a follow-up after `v1.1.0` exists.

### Notes

- npmjs already has `@nexartis/homeport-sdk@1.0.0` (2026-07-18, pre-#50). This minor republishes the current `dev` surface. Do not merge Homeport `dev` onto nanda `prod` to ship it.
- Public exports stay Homeport-named (`HomeportClient`, `HomeportError`). There is no deprecated `Nnn*` alias.

## [1.0.0] - 2026-07-18

### Rebrand — `@nexartis/nexartis-nanda-node-sdk` → `@nexartis/homeport-sdk`

The SDK is republished as **`@nexartis/homeport-sdk`** 1.0.0. It supersedes `@nexartis/nexartis-nanda-node-sdk` (last published as 1.2.1 on npm; the internal 1.3.0 line never shipped). The wire protocol, namespace surface, and error semantics are unchanged — only names, env vars, log prefix, and docs domain moved.

#### Added

- New package identity: `@nexartis/homeport-sdk` published on npmjs with SLSA provenance from `Nexartis/homeport-sdk`.
- Public docs site at **<https://homeport-sdk.nexartis.com>** (dev: `homeport-sdk-dev.nexartis.com`).
- `redirect-worker/` — Cloudflare Worker that 301-redirects legacy `nnn-sdk[-dev].nexartis.com` hostnames to the new docs origin for the announced deprecation window.
- `.github/workflows/deploy-redirect.yml` — deploys the redirect worker on push to `prod`.
- `scripts/gen-version.mjs` and `prebuild` script — `src/core/version.ts` is now regenerated from `package.json` on every build, eliminating the version-drift class of bugs.
- Playwright coverage under `typedoc-site/tests/` for the public docs landing page and generated API reference (resolves `NNN-SDK-AUDIT-010`).
- Namespace-level unit tests: `src/core/namespaces/{agents,orchestration,trust}.test.ts` — 202 tests green.
- `docs/REBRAND-RUNBOOK.md` — operator checklist for the migration (repo rename, tag relocation, custom-domain provisioning, publish gate, deprecate, downstream doc updates).

#### Changed — symbol and env migration

| Old (pre-1.0.0) | New (1.0.0) |
|---|---|
| `NnnClient` | `HomeportClient` |
| `NnnError` | `HomeportError` |
| `NnnErrorCode` | `HomeportErrorCode` |
| `NnnErrorContext` | `HomeportErrorContext` |
| `createNnnLogger`, `NnnLogger` | `createHomeportLogger`, `HomeportLogger` |
| `NNN_*` environment variables (e.g. `NNN_API_KEY`) | `HOMEPORT_*` (e.g. `HOMEPORT_API_KEY`) |
| Log prefix `[nnn-sdk]` | `[homeport-sdk]` |
| Docs domain `nnn-sdk.nexartis.com` | `homeport-sdk.nexartis.com` (legacy hostnames 301 during the deprecation window) |
| Repository `github.com/Nexartis/nexartis-nanda-node-sdk` | `github.com/Nexartis/homeport-sdk` |

#### Deprecated

- `@nexartis/nexartis-nanda-node-sdk` on npm is marked deprecated with a pointer to `@nexartis/homeport-sdk`. See [`docs/REBRAND-RUNBOOK.md`](./docs/REBRAND-RUNBOOK.md) for the exact `npm deprecate` command and downstream update sequence.

#### Notes

- Version number resets. `1.0.0` reflects the fresh package identity on npm, not a rewrite of the underlying code — consumers migrating from `@nexartis/nexartis-nanda-node-sdk@1.2.1` will find the runtime API source-compatible after applying the symbol migration above.
- Historical audit findings keep their `NNN-SDK-AUDIT-###` IDs in `docs/ISSUES.md` for provenance.
