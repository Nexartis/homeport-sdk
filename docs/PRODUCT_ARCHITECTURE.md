# Homeport SDK Product Architecture

## Executive summary

`@nexartis/homeport-sdk` is the official TypeScript client for Homeport — the open-source, self-hostable NANDA node from Nexartis. It helps agent builders, orchestrator developers, and edge-app teams register agents, discover peers, route A2A requests, run DAG workflows, inspect trust metadata, manage webhooks and developer keys, and interact with billing/payment endpoints exposed by a Homeport node.

The package is an SDK, not the Homeport runtime. It ships typed ESM output, declaration files, examples, and a generated TypeDoc site. The public docs site is deployed separately from the package as a Cloudflare Worker in `typedoc-site/`.

## Product overview

[Project NANDA](https://projectnanda.org) (Networked AI Agents in Decentralized Architecture), originated at MIT Media Lab, provides a decentralized discovery and trust layer for AI agents. **Homeport** is Nexartis' open-source, self-hostable implementation of that protocol. This SDK is the consumer-facing TypeScript entry point for applications that need to talk to a Homeport node without hand-writing HTTP calls.

Primary audiences:

- Agent developers registering, updating, refreshing, versioning, deprecating, or tombstoning agents.
- Orchestrator developers creating workflows, routing tasks, resolving protocol endpoints, and sending A2A requests.
- Trust/compliance consumers reading scores, frameworks, behavior analytics, compliance scans, and trust graphs.
- Platform developers managing webhooks, developer API keys, earnings actions, invoices, subscriptions, checkout sessions, and NP payment verification.
- Documentation readers using the hosted TypeDoc site at `https://homeport-sdk.nexartis.com`.

## Current capabilities

| Area | Current capability |
|---|---|
| Agent registry | Register, update, delete, lookup, search, list, refresh, version, deprecate, and tombstone agents. |
| Discovery and routing | NANDA index reads, best-match routing, A2A JSON-RPC, protocol lookup/discovery/export/resync, and adapter listing. |
| Orchestration | Create/update/run/cancel DAG workflows, inspect workflow runs, delegate tasks (`delegateTask`, `listDelegations`), scoped delegation grants (`grantDelegation`, `revokeDelegation`, `checkDelegation`), manage patterns, and raise/resolve conflicts. |
| Trust | Trust scores, frameworks, reputation, Lean Index resolution, compliance scans, behavior analytics, trust graph, and trust path reads. |
| Federation | Peer discovery, gossip status, federated agent listing, and A2A forwarding. |
| Webhooks | CRUD-style subscription management; create responses can include a signing secret. |
| Developers | API-key lifecycle plus developer earnings actions. |
| Billing/payments | Subscriptions, invoices, checkout sessions, NP payment verification, currencies, wallet balances, exchange rates, and conversion helpers. |
| Reliability | Retry/backoff, optional circuit breaker, optional response cache, in-flight GET deduplication, idempotency headers, hooks, trace context propagation, and typed errors. |

## System context

```mermaid
flowchart LR
  Developer[Developer app or Worker] --> SDK[Homeport SDK]
  SDK --> Node[Homeport node API]
  SDK --> A2A[External A2A agents]
  SDK --> Hooks[Caller metrics and logging hooks]
  Node --> Index[NANDA Index and registry]
  Node --> Trust[Trust and compliance data]
  Node --> Billing[Billing and payment services]
  Docs[TypeDoc docs site] --> Developer
```

## Public A2A 1.0 peers

`federation.searchAgents` uses KnowYourModel's public, stateless `agent-discovery` skill. `federation.sendMessage` handles public text skills. Both check the origin's card against an application-approved HTTPS endpoint before each `SendMessage`. They require JSON-RPC version 2.0 with the `A2A-Version: 1.0` header. They bypass the registry response cache and circuit breaker, omit credentials and disable redirects and retries. Applications that add credentials in request hooks must restrict those hooks to their own trusted routes.

A task reply exposes `getTask()` and `cancelTask()` for its original endpoint, task ID and context. A reconnect can inspect the same task while the handle remains in memory. The SDK keeps no durable task store. Discovery errors, invalid responses and RPC errors are typed separately from successful empty result sets.

## Delegation surface and A2A envelope (stability contract)

Scoped delegation grants (Voice-First 1.0 T1) are dispatched over the A2A JSON-RPC envelope, not a REST route. The SDK owns the wire helper (`_sendDelegationAction`) and exposes three methods on `client.orchestration`:

- `grantDelegation({ granted_by_did, granted_to_did, granted_scope, expires_at, granted_by_proof_hash, proof, parent_delegation_id?, revocable? })` — POSTs an A2A envelope with method `delegation.grant`. `proof` (PUH `DelegationGrantProof`) is required; the client fails closed before POST if `proof.signature` is missing. Returns `DelegationGrantResult` (`delegation_id`, `expires_at`, `kym_vc_id?`).
- `revokeDelegation({ delegation_id, reason? })` — `delegation.revoke`. Cascades to all descendants via `parent_delegation_id`.
- `checkDelegation(delegation_id)` — `delegation.check`. Returns `{ valid, revoked, revokedAt?, expired, expiresAt?, credentialSubject: { grantedByDid, grantedToDid, scope } }`.

Contract points:

1. Task delegation via `POST /api/orchestration/delegate` (existing) remains supported for coarse task hand-off; the new scoped-grant surface is for authority delegation with PUH provenance.
2. Parent/child invariants are enforced server-side by the Homeport node: `granted_scope` MUST be a subset of the parent's, `expires_at` MUST NOT exceed the parent's, and `revocable` cannot flip `true → false` between parent and child. Revocation cascades.
3. Types (`DelegationGrantRequest`, `DelegationGrantResult`, `DelegationRevokeRequest`, `DelegationRevokeResult`, `DelegationCheckResult`) are additive-only within the 1.x line; consumers must ignore unknown response fields.
4. Homeport's custom JSON-RPC actions use a JSON payload in a text part. The SDK wraps and unwraps the delegation envelope separately from public A2A 1.0 calls.
5. Authorization: Homeport requires the caller to be the delegator (or hold `operator`/`admin` scope). Passing a mismatched `granted_by_did` returns JSON-RPC error `-32001`. Off-domain A2A calls strip host/authorization headers per the existing envelope helper.

## Visibility lifecycle + agent metadata (Sprint D)

Sprint D (Open-Core Convergence) adds a visibility lifecycle and structured commercial metadata to agent records. All Sprint D fields are additive and optional on `HomeportAgent`, `RegisterAgentRequest`, and `UpdateAgentRequest`; consumers must ignore unknown response fields, and omitting a field defers to node policy.

### Visibility states

| State | Meaning |
|---|---|
| `private` | Hidden from discovery; direct lookup returns 404. |
| `unlisted` | Not shown in search/list, but resolvable by direct lookup. |
| `public` | Fully discoverable. |
| `for_hire` | Discoverable and flagged as available for paid engagement. |

### Discovery matrix

| Surface | `private` | `unlisted` | `public` | `for_hire` |
|---|---|---|---|---|
| Search / list | – | – | returned | returned |
| Lookup by ID | 404 | served | served | served |
| Federation gossip | – | – | propagated | propagated |

`agents.search()` accepts `visibility` and `for_hire` filters (serialized as query params when present); the node enforces the discovery matrix server-side.

### Metadata descriptors

- `PricingDescriptor` — `{ model: 'free' | 'per_request' | 'subscription' | 'usage', currency?, price?, unit? }`. Attaches to agents, capability-manifest entries, and individual MCP tools.
- `CapabilityManifestEntry` — `{ id, name?, description?, auth?, pricing? }` with `auth` in `'none' | 'bearer' | 'oauth2' | 'api_key' | 'custom'`.
- `McpMetadata` — `{ endpoint?, transport?, authentication?, tools? }` with `transport` in `'streamable-http' | 'sse' | 'stdio'` and per-tool `McpToolMetadata` (`{ name, description?, auth_required?, pricing? }`).
- Wire fields are snake_case: `visibility`, `capability_manifest`, `mcp_metadata`, `pricing`.

### Signed registration passthrough

`RegisterAgentRequest` additionally accepts the signed-AgentAddr fields `public_key_hex`, `signature_hex`, `signer_id`, and `ttl_seconds`; the node's `/register` route accepts signed AgentAddr records and persists these verbatim.

### Trust badges

`trust.getBadges(agentId?)` reads `GET /trust/badges` (with `?agent=<id>` when an agent ID is given) — Bronze/Silver/Gold badges computed on the fly from reputation snapshots (`TrustBadgeResponse`: `{ agents, total, badge_distribution, fetchedAt }`). Badges are a read-only projection; no additional node state is required.

### Stability

All Sprint D types are additive-only within the 1.x line, mirroring the delegation-grants contract: optional fields only, no renames or removals without a major bump.

## Main product flows

### Register and discover an agent

```mermaid
sequenceDiagram
  participant App as Consumer app
  participant SDK as HomeportClient
  participant Node as Homeport node
  App->>SDK: agents.register(agent profile)
  SDK->>Node: POST /api/agents/register

  Node-->>SDK: registration response
  App->>SDK: agents.searchAll(filters)
  SDK->>Node: paginated registry reads
  SDK-->>App: typed agent records
```

### Route a workflow and observe health

```mermaid
sequenceDiagram
  participant App as Orchestrator
  participant SDK as HomeportClient
  participant Node as Homeport node
  App->>SDK: orchestration.createWorkflow(dag)
  SDK->>Node: workflow create request
  App->>SDK: orchestration.runWorkflow(id, input)
  SDK->>Node: workflow run request
  App->>SDK: deepHealth()
  SDK->>Node: health checks
  SDK-->>App: workflow and subsystem status
```

## Product boundaries

- The SDK does not host a registry, store agent state, or process payments itself; it calls a Homeport node API.
- The SDK does not own consumer authentication flows beyond forwarding an optional API key as a bearer token.
- The SDK strips registry authorization headers for off-domain A2A calls to avoid leaking credentials.
- The package has zero runtime dependencies and relies on platform `fetch`.
- Browser use depends on the target NANDA Node's CORS configuration.
- The TypeDoc site is a deployable Cloudflare Worker, but the SDK package itself is not a deployed service.

## Integrations and dependencies

- Runtime: Node.js 20+, Bun, Deno, Cloudflare Workers, and modern browsers with `fetch`.
- Build/test/docs: TypeScript, Vitest, TypeDoc, Size Limit, pnpm.
- Publishing: npmjs public package with provenance via GitHub Actions.
- Docs hosting: Cloudflare Worker in `typedoc-site/` with dev and prod environments.
- Example edge consumer: `examples/workers-agent/` demonstrates a Worker calling `deepHealth()`.

## Security and privacy considerations

- API keys are passed through `Authorization: Bearer <key>` only for NANDA Node requests.
- Off-domain A2A requests use external headers that remove authorization.
- Webhook creation can return a signing secret; applications must store that outside logs and source control.
- Local examples document `HOMEPORT_API_KEY` as a secret and do not require a token to install the public npm package.
- Release provenance and npm Trusted Publishing are part of the package integrity model.

## Lifecycle notes

- Development targets `dev`; release publication and production docs deployment happen from `prod`.
- `release-please` manages changelog and release PRs.
- The root package publishes SDK artifacts. `typedoc-site/` is a private docs-site package and is not published to npm.
- Generated `dist/` and TypeDoc output should be regenerated through package scripts rather than hand-edited.

## Related docs

- [Testing strategy](./TESTING.md)
- [Known issues and audit findings](./ISSUES.md)
- [Document inventory](./DOCUMENT_INVENTORY.md)
