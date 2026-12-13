// SPDX-FileCopyrightText: 2026 Nexartis, LLC
// SPDX-License-Identifier: Apache-2.0

(() => {
	const commands = {
		pnpm: 'pnpm add @nexartis/homeport-sdk',
		npm: 'npm install @nexartis/homeport-sdk',
		bun: 'bun add @nexartis/homeport-sdk',
		deno: "import { HomeportClient } from 'npm:@nexartis/homeport-sdk';"
	};

	const codeEl = document.querySelector('[data-install-code] code');
	document.querySelectorAll('[data-tab]').forEach((tab) => {
		tab.addEventListener('click', () => {
			const key = tab.getAttribute('data-tab');
			if (!key || !(key in commands) || !codeEl) return;
			codeEl.textContent = commands[key];
			document.querySelectorAll('[data-tab]').forEach((btn) => {
				const active = btn === tab;
				btn.classList.toggle('is-active', active);
				btn.setAttribute('aria-selected', String(active));
			});
		});
	});

	document.querySelectorAll('[data-copy-target]').forEach((btn) => {
		btn.addEventListener('click', async () => {
			const id = btn.getAttribute('data-copy-target');
			const el = id ? document.getElementById(id) : null;
			if (!el) return;
			try {
				await navigator.clipboard.writeText(el.textContent?.trim() || '');
				const prev = btn.textContent;
				btn.textContent = 'Copied';
				setTimeout(() => {
					btn.textContent = prev || 'Copy';
				}, 1500);
			} catch {
				// Ignore clipboard restrictions
			}
		});
	});
})();
