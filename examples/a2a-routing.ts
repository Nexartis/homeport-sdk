// SPDX-License-Identifier: Apache-2.0
/**
 * Run with a trusted, exact HTTPS endpoint. See examples/README.md.
 * Public peers receive no registry API key.
 */
import { A2AError, HomeportClient } from '@nexartis/homeport-sdk';

async function main() {
	const [command, endpoint, input, ...flags] = process.argv.slice(2);
	if (!endpoint || !input || !['search', 'task'].includes(command)) {
		throw new Error('Expected search <registry-endpoint> <query> or task <peer-endpoint> <skill>');
	}
	const client = new HomeportClient({ baseUrl: new URL(endpoint).origin });

	if (command === 'search') {
		const result = await client.federation.searchAgents(endpoint, input);
		console.log('Matching records', result.total);
		return;
	}

	// Only use a task peer authorized to run this sample. A registry hit is metadata.
	const reply = await client.federation.sendMessage({
		endpoint, skill: input, text: 'Preview a sample', returnImmediately: true
	});
	if ('message' in reply) {
		console.log('Received a stateless reply');
		return;
	}

	// Inspect the original task after a reconnect. Never resend the original message.
	let current = await reply.getTask();
	if (flags.includes('--cancel') && current.status.state === 'TASK_STATE_WORKING') {
		current = await reply.cancelTask();
	}
	if (flags.includes('--replay')) current = await reply.getTask();
	console.log('Task state', current.status.state);
}

await main().catch(error => {
	if (error instanceof A2AError) {
		console.error('A2A request failed', error.reason, error.rpcCode ?? error.statusCode ?? '');
	} else {
		console.error('Check the command and trusted endpoint in examples/README.md');
	}
	process.exitCode = 1;
});
