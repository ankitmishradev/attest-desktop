import { useRef, useState, type PointerEvent } from 'react';

interface ResizablePaneOptions {
	initial: number;
	min: number;
	max: number;
	axis: 'x' | 'y';
	invert?: boolean;
}

/** Tracks the size of a pane and returns the drag handlers that resize it. */
export const useResizablePane = ({
	initial,
	min,
	max,
	axis,
	invert = false
}: ResizablePaneOptions) => {
	const [size, setSize] = useState(initial);
	const drag = useRef<{ start: number; size: number } | null>(null);

	const getPosition = (event: PointerEvent) =>
		axis === 'x' ? event.clientX : event.clientY;

	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = { start: getPosition(event), size };
	};

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (!drag.current) return;

		const delta = getPosition(event) - drag.current.start;
		const next = drag.current.size + (invert ? -delta : delta);
		setSize(Math.min(max, Math.max(min, next)));
	};

	const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
		drag.current = null;
		event.currentTarget.releasePointerCapture(event.pointerId);
	};

	return {
		size,
		handleProps: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp
		}
	};
};
