// SPDX-License-Identifier: Apache-2.0
/** Public, non-streaming A2A 1.0 JSON-RPC peers. */
import { HomeportError, HomeportErrorCode } from './errors.js';
import type { HomeportClientInternals } from './namespace-helpers.js';
import { generateRequestId } from './sse.js';

const JSON_TYPE = 'application/json';
const TEXT_TYPE = 'text/plain';

export type A2AErrorReason = 'missing' | 'withdrawn' | 'not-callable' | 'transport' | 'invalid-response' | 'rpc';

/** A discovery refusal, transport failure or invalid reply never represents zero hits. */
export class A2AError extends HomeportError {
	constructor(
		public readonly reason: A2AErrorReason,
		public readonly rpcCode?: number,
		status?: number
	) {
		const code = status ? HomeportError.fromStatus(status, '').code
			: reason === 'transport' ? HomeportErrorCode.NETWORK_ERROR
			: HomeportErrorCode.VALIDATION_ERROR;
		super(code, `A2A: ${reason}`, status);
		this.name = 'A2AError';
	}
}

export interface A2ASearchResult {
	/** Discovery metadata only. A result URL does not authorize remote calls. */
	results: Array<Record<string, unknown> & { id: string; name: string }>;
	total: number;
	limit: number;
}

export interface A2AMessageRequest {
	/** Exact trusted HTTPS JSON-RPC URL. Never populate from an unverified search hit. */
	endpoint: string;
	skill: string;
	text: string;
	returnImmediately?: boolean;
}

const taskStates = [
	'TASK_STATE_SUBMITTED', 'TASK_STATE_WORKING', 'TASK_STATE_INPUT_REQUIRED', 'TASK_STATE_AUTH_REQUIRED',
	'TASK_STATE_COMPLETED', 'TASK_STATE_CANCELED', 'TASK_STATE_FAILED', 'TASK_STATE_REJECTED'
] as const;

export interface A2ATask {
	id: string;
	contextId: string;
	status: { state: typeof taskStates[number] };
	[key: string]: unknown;
}

/** Only a task reply grants access to operations bound to its original peer and identity. */
export type A2AReply =
	| { message: { messageId: string; contextId: string; role: 'ROLE_AGENT'; parts: Array<{ text: string }> } }
	| { task: A2ATask; getTask(): Promise<A2ATask>; cancelTask(): Promise<A2ATask> };

function record(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
	return typeof value === 'string' && value.trim().length > 0;
}

function valid(condition: unknown): asserts condition {
	if (!condition) throw new A2AError('invalid-response');
}

function configure(condition: unknown): asserts condition {
	if (!condition) throw new HomeportError(HomeportErrorCode.CONFIGURATION_ERROR, 'Invalid A2A request');
}

async function request(client: HomeportClientInternals, url: string, body?: string): Promise<unknown> {
	const discovery = body === undefined;
	const context = discovery ? 'a2a.discovery' : 'a2a.rpc';
	let response: Response;
	try {
		const init: RequestInit = discovery ? { method: 'GET' } : {
			method: 'POST',
			headers: { 'content-type': JSON_TYPE, 'a2a-version': '1.0' },
			body
		};
		response = await client.fetch(url, {
			...init, cache: 'no-store', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer'
		}, context, true, true);
	} catch (error) {
		const status = error instanceof HomeportError ? error.statusCode : undefined;
		const reason = discovery && status === 404 ? 'missing'
			: discovery && status === 410 ? 'withdrawn' : 'transport';
		throw new A2AError(reason, undefined, status);
	}
	valid(response.status === 200 && response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === JSON_TYPE);
	try {
		return await client.safeParseJson<unknown>(response, context, true, url);
	} catch {
		throw new A2AError('invalid-response');
	}
}

function supports(modes: unknown, mime: string): boolean {
	return Array.isArray(modes) && modes.every(text) && modes.includes(mime);
}

function publicAccess(requirements: unknown): boolean {
	return requirements === undefined || (Array.isArray(requirements) && requirements.length === 0);
}

async function discover(client: HomeportClientInternals, endpoint: string, skill: string, mime: string) {
	configure(text(endpoint) && text(skill) && URL.canParse(endpoint));
	const url = new URL(endpoint);
	configure(url.protocol === 'https:' && !url.username && !url.password &&
		!url.search && !url.hash && url.href === endpoint);
	const card = await request(client, url.origin + '/.well-known/agent-card.json');
	if (!record(card) || !text(card.name) || !text(card.description) || !text(card.version) ||
		!record(card.capabilities) || !publicAccess(card.securityRequirements) ||
		!Array.isArray(card.supportedInterfaces) || !card.supportedInterfaces.some(item =>
			record(item) && item.protocolBinding === 'JSONRPC' &&
			item.protocolVersion === '1.0' && item.url === endpoint && !item.tenant
		) || !Array.isArray(card.skills)) {
		throw new A2AError('not-callable');
	}

	const extensions = card.capabilities.extensions;
	if (extensions !== undefined && (!Array.isArray(extensions) || extensions.some(ext =>
		!record(ext) || !text(ext.uri) || (ext.required !== undefined && ext.required !== false)
	))) throw new A2AError('not-callable');

	const matches = card.skills.filter(item => record(item) && item.id === skill);
	const [advertised] = matches;
	if (matches.length !== 1 || !publicAccess(advertised.securityRequirements) ||
		!supports(advertised.inputModes ?? card.defaultInputModes, mime) ||
		!supports(advertised.outputModes ?? card.defaultOutputModes, mime)) {
		throw new A2AError('not-callable');
	}
}

async function rpc(client: HomeportClientInternals, endpoint: string, method: 'SendMessage' | 'GetTask' | 'CancelTask', params: object) {
	const id = generateRequestId();
	const body = await request(client, endpoint, JSON.stringify({ jsonrpc: '2.0', id, method, params }));
	valid(record(body) && body.jsonrpc === '2.0' && body.id === id && !('method' in body) &&
		('error' in body) !== ('result' in body));
	if ('error' in body) {
		const error = body.error;
		valid(record(error) && typeof error.code === 'number' && Number.isInteger(error.code) && text(error.message));
		throw new A2AError('rpc', error.code);
	}
	valid(record(body.result));
	return body.result;
}

async function send(client: HomeportClientInternals, endpoint: string, part: object, returnImmediately = false) {
	const messageId = generateRequestId();
	const result = await rpc(client, endpoint, 'SendMessage', {
		message: { role: 'ROLE_USER', messageId, parts: [part] },
		...(returnImmediately ? { configuration: { returnImmediately: true } } : {})
	});
	valid(('message' in result) !== ('task' in result));
	if ('message' in result) {
		const message = result.message;
		valid(record(message) && message.role === 'ROLE_AGENT' && text(message.messageId) &&
			message.messageId !== messageId && text(message.contextId) &&
			Array.isArray(message.parts) && message.parts.length > 0 && message.parts.every(record));
	}
	return result;
}

export async function searchAgents(client: HomeportClientInternals, endpoint: string, query: string): Promise<A2ASearchResult> {
	configure(text(query));
	await discover(client, endpoint, 'agent-discovery', JSON_TYPE);
	const { message } = await send(client, endpoint, {
		mediaType: JSON_TYPE, data: { operation: 'search_agents', arguments: { query } }
	});
	valid(record(message) && Array.isArray(message.parts) && message.parts.length === 1);
	const [part] = message.parts;
	valid(part.mediaType === JSON_TYPE && !('text' in part) && !('url' in part) && !('raw' in part));
	const data = part.data;
	valid(record(data) && Array.isArray(data.results) && data.results.every(item =>
		record(item) && text(item.id) && text(item.name)
	) && typeof data.total === 'number' && Number.isSafeInteger(data.total) && data.total >= data.results.length &&
		typeof data.limit === 'number' && Number.isSafeInteger(data.limit) && data.limit > 0 && data.limit >= data.results.length);
	return { results: data.results, total: data.total, limit: data.limit };
}

function parseTask(value: unknown): A2ATask {
	valid(record(value) && text(value.id) && text(value.contextId) && record(value.status));
	const state = value.status.state;
	valid(taskStates.some(candidate => candidate === state));
	return value as A2ATask;
}

export async function sendMessage(client: HomeportClientInternals, request: A2AMessageRequest): Promise<A2AReply> {
	const { endpoint, skill, text: content, returnImmediately } = request;
	configure(text(content) && (returnImmediately === undefined || typeof returnImmediately === 'boolean'));
	await discover(client, endpoint, skill, TEXT_TYPE);
	const result = await send(client, endpoint, { text: content }, returnImmediately);
	if ('message' in result) {
		const { message } = result;
		valid(record(message) && Array.isArray(message.parts) && message.parts.every(part =>
			text(part.text) && !('data' in part) && !('url' in part) && !('raw' in part) &&
			(part.mediaType === undefined || part.mediaType === TEXT_TYPE)
		));
		return { message } as A2AReply;
	}

	const task = parseTask(result.task);
	const { id, contextId } = task;
	let state = task.status.state;
	async function inspect(method: 'GetTask' | 'CancelTask') {
		const terminal = () => ['TASK_STATE_COMPLETED', 'TASK_STATE_CANCELED', 'TASK_STATE_FAILED', 'TASK_STATE_REJECTED'].includes(state);
		configure(method !== 'CancelTask' || !terminal());
		const next = parseTask(await rpc(client, endpoint, method, { id }));
		valid(next.id === id && next.contextId === contextId && (!terminal() || next.status.state === state));
		valid(method !== 'CancelTask' || next.status.state === 'TASK_STATE_CANCELED');
		state = next.status.state;
		return next;
	}
	return { task, getTask: () => inspect('GetTask'), cancelTask: () => inspect('CancelTask') };
}
