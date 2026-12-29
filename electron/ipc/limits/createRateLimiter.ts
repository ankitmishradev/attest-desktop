/**
 * Creates a fixed-window rate limiter.
 * @param options.maxRequests - Requests allowed per window.
 * @param options.windowMs - Window length in milliseconds.
 * @returns A function that returns `true` while the caller is within the limit.
 */
export function createRateLimiter(options: {
	maxRequests: number;
	windowMs: number;
}) {
	const { maxRequests, windowMs } = options;
	let windowStart = 0;
	let count = 0;

	return function isAllowed() {
		const now = Date.now();

		if (now - windowStart >= windowMs) {
			windowStart = now;
			count = 0;
		}

		count += 1;
		return count <= maxRequests;
	};
}
