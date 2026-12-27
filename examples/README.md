# Examples

Runnable examples for `@nexartis/homeport-sdk`. Each `.ts` file is
self-contained and uses the public package name, so you can copy it into your
own project verbatim after `pnpm add @nexartis/homeport-sdk`.

All examples are licensed under the **Apache-2.0 License** (see SPDX header at top of
each file).

## Prerequisites

- Node 20+ (or Bun / Deno with `fetch`)
- For authenticated Homeport examples, export the key as `HOMEPORT_API_KEY`. Public A2A discovery needs no key.

```bash
export HOMEPORT_API_KEY="nnn_..."
```

## Running locally from a checkout

From the repo root:

```bash
pnpm install
pnpm run build      # compiles src/ to dist/
npx tsx examples/<example>.ts
```

> The examples import from `@nexartis/homeport-sdk`. When running
> from inside this repo, pnpm workspace resolution points that specifier at
> the local package, so no extra setup is required.

## Index

| File | What it demonstrates |
|------|----------------------|
| [`register-and-discover.ts`](./register-and-discover.ts) | Register an agent, search by capability, auto-paginate results, lookup by id. |
| [`orchestrate-workflow.ts`](./orchestrate-workflow.ts) | Build a DAG workflow, run it, inspect step status, list workflows. |
| [`a2a-routing.ts`](./a2a-routing.ts) | A2A 1.0 registry search and task inspection, cancellation and replay. |
| [`health-monitoring.ts`](./health-monitoring.ts) | Lifecycle hooks, circuit breaker, deep health, index diff + subscribe. |
| [`workers-agent/`](./workers-agent) | Minimal Cloudflare Workers consumer that calls the SDK from the edge. |

## Public A2A examples

Set `KYM_A2A_URL` to the exact HTTPS JSON-RPC URL of a trusted KnowYourModel registry. The registry advertises `/api/a2a` on its own origin and handles the `agent-discovery` skill without creating a task.

```bash
npx tsx examples/a2a-routing.ts search "$KYM_A2A_URL" planning
```

For a separate authorized sample agent, set `TASK_A2A_URL` to its approved HTTPS JSON-RPC endpoint and `TASK_SKILL` to its text skill ID. The next command sends “Preview a sample” once. It checks the task if one was created. Add `--cancel` to request cancellation if that task is still working. Use `--replay` to inspect the same task again.

```bash
npx tsx examples/a2a-routing.ts task "$TASK_A2A_URL" "$TASK_SKILL" --replay
```

Keep endpoint selection under operator control. Search results, metadata pages and Homeport's custom delegation endpoint do not establish a public task binding. The example exits with status 1 on a discovery or RPC failure. A successful search may return zero matches.

## Full API reference

Generated TypeDoc for every public export is hosted at
<https://homeport-sdk.nexartis.com>.
