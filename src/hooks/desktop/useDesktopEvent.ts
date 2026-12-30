import { useEffect, useRef } from 'react';

import { getEventApiName } from '@/shared/contracts';

import {
	desktop,
	type EventData,
	type EventName,
	type FeatureName
} from '@/src/services/desktop';

/**
 * Listens to an event pushed by the main process for as long as the component is mounted.
 * The latest `listener` is always used, so it needs no `useCallback`.
 *
 * @example
 * useDesktopEvent('window', 'stateChanged', (state) => setMaximized(state.isMaximized));
 */
export const useDesktopEvent = <F extends FeatureName, E extends EventName<F>>(
	feature: F,
	event: E,
	listener: (payload: EventData<F, E>) => void
) => {
	const latest = useRef(listener);
	useEffect(() => {
		latest.current = listener;
	});

	useEffect(() => {
		const subscribe = (
			desktop[feature] as unknown as Record<
				string,
				(cb: (payload: EventData<F, E>) => void) => () => void
			>
		)[getEventApiName(event)];
		return subscribe?.((payload) => latest.current(payload));
	}, [feature, event]);
};
