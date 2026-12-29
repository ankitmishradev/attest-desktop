import {
	ForbiddenError,
	IpcRegistrationError,
	RateLimitError,
	ValidationError
} from '@/electron/errors';
import { config } from '@/electron/config';
import { isTrustedSender } from '@/electron/security';
import {
	getChannelName,
	type FeatureContract,
	type HandlersOf
} from '@/shared/contracts';
import { toIpcError } from '@/electron/utils';

import { createRateLimiter, withTimeout } from '../limits';
import { register } from './register';

/**
 * Registers given handlers for a given feature contract with their corresponding IPC channels.
 * Each channel rejects untrusted senders, validates the request and response,
 * and sends every failure through `toIpcError`, the single IPC error boundary.
 *
 * @param contract - The feature contract to register handlers for.
 * @param handlers - The handlers to register for the feature contract.
 */
export function registerAll<C extends FeatureContract>(
	contract: C,
	handlers: HandlersOf<C>
) {
	for (const method of Object.keys(contract.invoke)) {
		const channel = getChannelName(contract.name, method);
		const def = contract.invoke[method];
		const handler = handlers[method] as (request: unknown) => unknown;

		if (!def || typeof handler !== 'function') {
			throw new IpcRegistrationError(
				`Missing IPC handler for "${contract.name}.${method}"`,
				{ context: { channel } }
			);
		}

		const isWithinRateLimit = createRateLimiter(config.ipc.rateLimit);

		register(channel, async (event, request) => {
			try {
				if (!isTrustedSender(event)) {
					throw new ForbiddenError('Untrusted sender');
				}

				if (!isWithinRateLimit()) {
					throw new RateLimitError('Too many requests');
				}

				const parsed = def.request.safeParse(request);
				if (!parsed.success) {
					throw ValidationError.fromZod(parsed.error);
				}

				const result = await withTimeout(
					Promise.resolve(handler(parsed.data)),
					config.ipc.timeoutMs
				);
				return { ok: true, data: def.response.parse(result) };
			} catch (error) {
				return { ok: false, error: toIpcError(error, channel) };
			}
		});
	}
}
