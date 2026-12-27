// SPDX-License-Identifier: Apache-2.0
import { afterEach, describe, expect, it, vi } from 'vitest';
import { A2AError, HomeportClient, HomeportErrorCode } from '../index.js';

const origin = 'https://registry.invalid';
const endpoint = origin + '/api/a2a';
const cardUrl = origin + '/.well-known/agent-card.json';
const json = 'application/json';
const headers = { 'content-type': json, 'a2a-version': '1.0' };
const binding = { protocolBinding: 'JSONRPC', protocolVersion: '1.0', url: endpoint };
const card = {
	name: 'Registry', description: 'Public search', version: '1',
	capabilities: { extensions: [{ uri: 'https://registry.invalid/optional' }] },
	defaultInputModes: [json], defaultOutputModes: [json],
	supportedInterfaces: [binding],
	skills: [{ id: 'agent-discovery', name: 'Search', description: 'Public search', tags: ['search'] }]
};
const taskCard = {
	...card, skills: [{ ...card.skills[0], id: 'review', inputModes: ['text/plain'], outputModes: ['text/plain'] }]
};
const textRequest = { endpoint, skill: 'review', text: 'Preview a sample', returnImmediately: true };
const identity = { id: 'task-T', contextId: 'ctx-C' };
const working = { ...identity, status: { state: 'TASK_STATE_WORKING' } };
const canceled = { ...identity, status: { state: 'TASK_STATE_CANCELED' } };
const ok = (id: string, result: unknown) => ({ id, jsonrpc: '2.0', result });
const error = (id: string, code: number) => ({ id, jsonrpc: '2.0', error: { code, message: 'unknown operation' } });
const page = { results: [], total: 0, limit: 10 };
const answer = (data: unknown) => ({
	message: {
		messageId: 'agent-R', contextId: 'ctx-C', role: 'ROLE_AGENT',
		parts: [{ mediaType: json, data }]
	}
});

function peer(...responses: unknown[]) {
	const ids = ['user-M', 'send', 'get', 'cancel', 'replay'];
	vi.stubGlobal('crypto', { randomUUID: () => ids.shift() });
	const frames: unknown[] = [];
	const fetch = vi.fn(async (url: string, init: RequestInit) => {
		const { method, headers, body, credentials, redirect, cache, referrerPolicy } = init;
		frames.push({ url, method, headers, body: body && JSON.parse(String(body)), credentials, redirect, cache, referrerPolicy });
		const next = responses.shift();
		if (next instanceof Error) throw next;
		if (next instanceof Response) return next;
		return Response.json(next);
	});
	vi.stubGlobal('fetch', fetch);
	const { federation } = new HomeportClient({
		baseUrl: 'https://homeport.invalid', apiKey: 'fixture', cache: {},
		traceContext: { traceparent: 'fixture' }, retryConfig: { maxRetries: 3, baseDelayMs: 0 }
	});
	return { frames, search: () => federation.searchAgents(endpoint, 'planning'), send: () => federation.sendMessage(textRequest) };
}

const defaults = { credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer' };
const get = { url: cardUrl, method: 'GET', headers: undefined, body: undefined, ...defaults };
const post = (id: string, method: string, params: unknown) => ({
	url: endpoint, method: 'POST', headers, body: { jsonrpc: '2.0', id, method, params }, ...defaults
});

afterEach(() => vi.unstubAllGlobals());

describe('A2A 1.0 public registry', () => {
	it('submits the advertised operation and distinguishes no matches from withdrawal on the next call', async () => {
		const { frames, search } = peer(card, ok('send', answer(page)), Response.json({}, { status: 410 }));
		await expect(search()).resolves.toEqual(page);
		await expect(search()).rejects.toMatchObject({ reason: 'withdrawn', statusCode: 410 });
		expect(frames).toStrictEqual([
			get,
			post('send', 'SendMessage', {
				message: {
					messageId: 'user-M', role: 'ROLE_USER',
					parts: [{ mediaType: json, data: { operation: 'search_agents', arguments: { query: 'planning' } } }]
				}
			}),
			get
		]);
	});

	it('returns discovery metadata without calling the listed URL', async () => {
		const found = { ...page, results: [{ id: 'record', name: 'Agent', url: 'https://other.invalid' }], total: 1 };
		const { frames, search } = peer(card, ok('send', answer(found)));
		await expect(search()).resolves.toEqual(found);
		expect(frames).toHaveLength(2);
	});

	it.each([
		['redacted', { name: 'Redacted' }],
		['metadata-only', { ...card, supportedInterfaces: [{ ...binding, url: origin + '/api/agents/sample' }] }],
		['other origin', { ...card, supportedInterfaces: [{ ...binding, url: 'https://other.invalid/api/a2a' }] }],
		['other binding', { ...card, supportedInterfaces: [{ ...binding, protocolBinding: 'HTTP+JSON' }] }],
		['other version', { ...card, supportedInterfaces: [{ ...binding, protocolVersion: '0.3' }] }],
		['other skill', taskCard],
		['unsupported input', { ...card, defaultInputModes: ['text/plain'] }],
		['unsupported output', { ...card, skills: [{ ...card.skills[0], outputModes: ['text/plain'] }] }],
		['required extension', { ...card, capabilities: { extensions: [{ uri: origin, required: true }] } }],
		['requires access', { ...card, securityRequirements: [{ token: [] }] }],
		['requires tenant', { ...card, supportedInterfaces: [{ ...binding, tenant: 'private' }] }]
	])('declines a %s card before dispatch', async (_, rejected) => {
		const { frames, search } = peer(rejected);
		await expect(search()).rejects.toMatchObject({ reason: 'not-callable' });
		expect(frames).toStrictEqual([get]);
	});

	it.each([[404, 'missing'], [410, 'withdrawn'], [503, 'transport']] as const)('reports HTTP %d', async (status, reason) => {
		const { frames, search } = peer(Response.json({ detail: 'private' }, { status }));
		const failure = await search().catch(e => e);
		expect(failure).toBeInstanceOf(A2AError);
		expect(failure).toMatchObject({ reason, statusCode: status });
		expect(failure.message).not.toContain('private');
		expect(frames).toStrictEqual([get]);
	});

	it.each(['invalid', 'http://registry.invalid/rpc', origin + '/rpc?x=1', origin + '/rpc#id', 'https://user@registry.invalid/rpc'])(
		'rejects unsuitable caller endpoint %s before discovery', async url => {
			const { frames } = peer();
			const client = new HomeportClient({ baseUrl: origin });
			await expect(client.federation.searchAgents(url, 'planning')).rejects.toMatchObject({ code: HomeportErrorCode.CONFIGURATION_ERROR });
			expect(frames).toHaveLength(0);
		}
	);

	it.each([
		['wrong correlation', ok('other', answer(page))],
		['wrong role', ok('send', { message: { ...answer(page).message, role: 'ROLE_USER' } })],
		['concurrent result and error', { ...error('send', 1), result: answer(page) }],
		['invalid error', { ...error('send', 1), error: { code: '1' } }],
		['task and message', ok('send', { ...answer(page), task: working })],
		['stateless search returned task', ok('send', { task: working })],
		['malformed hit', ok('send', answer({ ...page, total: 1, results: [{}] }))],
		['malformed count', ok('send', answer({ ...page, total: -1 }))],
		['non-JSON', new Response('unexpected')],
		['bad JSON', new Response('{', { headers: { 'content-type': json } })]
	])('rejects %s as an invalid reply', async (_, reply) => {
		const { search } = peer(card, reply);
		await expect(search()).rejects.toMatchObject({ reason: 'invalid-response' });
	});

	it('preserves the correlated RPC error code', async () => {
		const { search } = peer(card, error('send', -32004));
		await expect(search()).rejects.toMatchObject({ reason: 'rpc', rpcCode: -32004 });
	});
});

describe('A2A 1.0 text and tasks', () => {
	it('accepts a text reply without offering task methods', async () => {
		const result = { message: { ...answer(page).message, parts: [{ text: 'Ready' }] } };
		await expect(peer(taskCard, ok('send', result)).send()).resolves.toStrictEqual(result);
	});

	it('inspects, cancels and replays a single task without resubmission', async () => {
		const { send, frames } = peer(taskCard, ok('send', { task: working }), ok('get', working), ok('cancel', canceled), ok('replay', canceled));
		const handle = await send();
		if (!('task' in handle)) throw new Error('Expected task');
		expect(handle.task).toEqual(working);
		await expect(handle.getTask()).resolves.toEqual(working);
		await expect(handle.cancelTask()).resolves.toEqual(canceled);
		await expect(handle.getTask()).resolves.toEqual(canceled);
		await expect(handle.cancelTask()).rejects.toMatchObject({ code: HomeportErrorCode.CONFIGURATION_ERROR });
		expect(frames).toStrictEqual([
			get,
			post('send', 'SendMessage', {
				message: { messageId: 'user-M', role: 'ROLE_USER', parts: [{ text: 'Preview a sample' }] },
				configuration: { returnImmediately: true }
			}),
			post('get', 'GetTask', { id: identity.id }),
			post('cancel', 'CancelTask', { id: identity.id }),
			post('replay', 'GetTask', { id: identity.id })
		]);
	});

	it.each([
		['new task', { ...working, id: 'other' }],
		['new context', { ...working, contextId: 'other' }],
		['unknown state', { ...working, status: { state: 'completed' } }],
		['conflicting terminal replay', working]
	])('refuses %s', async (_, next) => {
		const { send } = peer(taskCard, ok('send', { task: canceled }), ok('get', next));
		const handle = await send();
		if (!('task' in handle)) throw new Error('Expected task');
		await expect(handle.getTask()).rejects.toMatchObject({ reason: 'invalid-response' });
	});

	it('never retries an uncertain SendMessage even with retries configured', async () => {
		const { frames, send } = peer(taskCard, new Error('fetch failed'));
		await expect(send()).rejects.toMatchObject({ reason: 'transport' });
		expect(frames).toHaveLength(2);
	});

	it('does not restart a lost task', async () => {
		const { frames, send } = peer(taskCard, ok('send', { task: working }), error('get', -32001));
		const handle = await send();
		if (!('task' in handle)) throw new Error('Expected task');
		await expect(handle.getTask()).rejects.toMatchObject({ reason: 'rpc', rpcCode: -32001 });
		expect(frames).toHaveLength(3);
	});
});
