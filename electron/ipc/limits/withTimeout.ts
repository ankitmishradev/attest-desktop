import { TimeoutError } from '@/electron/errors';

/**
 * Rejects with `TimeoutError` if the work does not finish in time.
 * The underlying work is not cancelled, only its result is abandoned.
 * @param work - The pending work.
 * @param timeoutMs - Maximum time to wait, in milliseconds.
 */
export async function withTimeout<T>(work: Promise<T>, timeoutMs: number) {
	let timer: NodeJS.Timeout | undefined;

	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(
			() => reject(new TimeoutError('Request timed out')),
			timeoutMs
		);
	});

	try {
		return await Promise.race([work, timeout]);
	} finally {
		clearTimeout(timer);
	}
}
