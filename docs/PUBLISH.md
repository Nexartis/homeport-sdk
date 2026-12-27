# Homeport SDK publish runbook

Canonical process for shipping `@nexartis/homeport-sdk` after the 1.1.0
cut. Rebrand one-shot steps (repo rename, `legacy/*` tags) stay in
`docs/REBRAND-RUNBOOK.md`. This file is what you run next time.

**Never merge nanda history onto Homeport `prod`.** PR #54 overwrites
`origin/prod` with the Homeport line. The old nanda SHA `e4f0c95` stays
reachable until garbage-collected. PR #49 stays closed.

## Identity

| ref | package | how it ships |
| --- | --- | --- |
| `origin/dev` | `@nexartis/homeport-sdk` | `v*.*.*` tag on `dev` whose name equals `v${package.json version}` |
| `origin/prod` | `@nexartis/homeport-sdk` | git ref only — publish still tags `dev`, never `prod` |

The publisher checks the exact tag, commit, ancestry on `origin/dev`,
package name, version, registry and provenance setting before running
project code. A normal tag push still triggers `publish.yml`. Branch
pushes do not publish directly. Never move, delete or recreate a tag
to trigger publication.

## GitHub Actions and Trusted Publishing

1. Run `pnpm run validate` and merge the reviewed changes to `dev`.
2. Review and merge the release-please version PR. Its workflow creates
   the tag and GitHub Release. [GitHub suppresses the resulting push
   event](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow),
   so a separate job with `actions: write` dispatches `publish.yml` on
   `dev` with the release tag and full commit SHA.
3. Check **both** runs. Dispatch success only means GitHub accepted
   the request. The publisher requires the latest stable GitHub Release
   created by `github-actions[bot]`, a matching manifest, and a tag
   resolving to the reviewed commit. It checks out that commit, builds,
   runs tests and size checks, then uses npm OIDC with provenance.
4. Verify the version, Git commit and provenance in npm and compare them
   with the GitHub Release and publisher run.

   ```bash
   npm view @nexartis/homeport-sdk@X.Y.Z version gitHead dist.attestations --json
   gh release view vX.Y.Z --repo Nexartis/homeport-sdk
   ```

### Retry an existing release

Re-run the original publisher run if available. If dispatch was missed,
verify the tag and release commit independently before dispatching from
the default branch. The operator needs write access to Actions.

```bash
gh workflow run publish.yml --repo Nexartis/homeport-sdk --ref dev \
  -f tag=vX.Y.Z -f expected_sha=FULL_REVIEWED_40_CHARACTER_COMMIT
```

The dispatch commit must equal the release commit. The only exception
is recovery of `v1.4.0` at `c57ceebfb2189fe358fce1ff60133e5ee004a23b`.
Its original workflow did not support dispatch. For this release alone
the newer `dev` commit may differ only in the two release workflows and
this runbook. None ship in the npm package. npm's [provenance statement](https://github.com/npm/cli/blob/latest/workspaces/libnpmpublish/lib/provenance.js)
records the actual workflow `GITHUB_SHA` on `dev`, while npm `gitHead`
identifies the checked-out release commit. Verify both. If any source
changed, stop and ship a new reviewed release.

### Trusted Publisher (required for CI)

npmjs → `@nexartis/homeport-sdk` → **Publishing access** → Trusted
Publisher:

- Repository: `Nexartis/homeport-sdk`
- Workflow filename: `publish.yml`
- Environment: **none** (the job has no `environment:`)

Without this, the job reaches `npm publish --provenance` and fails
`ENEEDAUTH`.

Keep npm credentials out of the workflow. A stale token can shadow
OIDC. For authentication errors, check the trusted publisher and job
permissions before retrying through GitHub Actions.

## Docs site

`deploy-docs.yml` / `deploy-redirect.yml` still fire on `prod` (nanda
tree). After a Homeport publish, dispatch docs from the tag:

```bash
gh workflow run deploy-docs.yml --repo Nexartis/homeport-sdk --ref vX.Y.Z
curl -sI https://homeport-sdk.nexartis.com/
```

## 1.1.0 record (2026-08-13)

- PR: https://github.com/Nexartis/homeport-sdk/pull/51 (merged `ea08a57`)
- Tag: `v1.1.0` → `ea08a57`
- Release: https://github.com/Nexartis/homeport-sdk/releases/tag/v1.1.0
- CI publish run `31675079695`: guard/tests green; first attempt 404
  (stale `NPM_TOKEN`); second attempt `ENEEDAUTH` (no Trusted Publisher)
- Local publish: `npm publish --auth-type=web --provenance=false`
  as `tony-nexartis` at 2026-08-13T07:01:35Z
- npmjs: `@nexartis/homeport-sdk@1.1.0`, `gitHead=ea08a57`

## 1.2.0 record (2026-08-23, unpublished)

- Tag `v1.2.0` exists. npmjs still `1.1.0`.
- First CI: `ENEEDAUTH` (no Trusted Publisher).
- After a read-only `NPM_TOKEN` was set: PUT returned **404** (forbidden publish).
- That repo secret was **deleted** 2026-08-23 so it cannot shadow OIDC.

## Do not

- Merge Homeport `dev` onto nanda `prod`
- Force-push `prod` or delete nanda 1.3.0 history
- Publish Homeport under `@nexartis/nexartis-nanda-node-sdk`
- Hand a long-lived npm token to an agent or commit it
- Re-cut `v1.0.0`–`v1.3.0` (legacy)
- `npm unpublish` a failed version — ship a new patch instead
