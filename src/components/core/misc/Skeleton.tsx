import { forwardRef, useSyncExternalStore } from 'react';
import {
	alpha,
	Skeleton as MuiSkeleton,
	useTheme,
	type SxProps,
	type Theme
} from '@mui/material';

import type { SkeletonProps } from './types';

let frameTimestamp = 0;
let rafId: number | null = null;
const listeners = new Set<() => void>();

const startClock = () => {
	if (rafId !== null || typeof window === 'undefined') return;

	const tick = (timestamp: number) => {
		frameTimestamp = timestamp;
		listeners.forEach((listener) => listener());

		if (listeners.size > 0) {
			rafId = window.requestAnimationFrame(tick);
		} else {
			rafId = null;
		}
	};

	rafId = window.requestAnimationFrame(tick);
};

const stopClock = () => {
	if (rafId === null || typeof window === 'undefined') return;

	window.cancelAnimationFrame(rafId);
	rafId = null;
};

const subscribeToClock = (listener: () => void) => {
	listeners.add(listener);
	startClock();

	return () => {
		listeners.delete(listener);

		if (listeners.size === 0) stopClock();
	};
};

const getClockSnapshot = () => frameTimestamp;

const getServerSnapshot = () => 0;

const getWaveStyles = (
	theme: Theme,
	phase: number,
	animation: SkeletonProps['animation']
) => {
	const baseColor = alpha(
		theme.palette.primary.main,
		theme.palette.mode === 'light' ? 0.14 : 0.22
	);
	const highlightColor = alpha(
		theme.palette.primary.light,
		theme.palette.mode === 'light' ? 0.34 : 0.42
	);

	if (animation === 'pulse') {
		const pulsePhase = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);

		return {
			backgroundColor: baseColor,
			opacity: 0.32 + pulsePhase * 0.68,
			boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.08)}`
		};
	}

	if (animation === 'wave') {
		return {
			backgroundColor: baseColor,
			backgroundImage: `linear-gradient(90deg, transparent 0%, ${baseColor} 30%, ${highlightColor} 50%, ${baseColor} 70%, transparent 100%)`,
			backgroundSize: '250% 100%',
			backgroundPosition: `${-100 + phase * 200}% 0`,
			backgroundRepeat: 'no-repeat'
		};
	}

	return {
		backgroundColor: baseColor
	};
};

const mergeSx = (base: SxProps<Theme>, extra?: SxProps<Theme>) =>
	[base, extra].flat() as SxProps<Theme>;

/**
 * Loading placeholder shape. Behaves like the MUI `Skeleton` but, by default,
 * every skeleton on screen animates in step (one shared clock) so they pulse
 * together instead of at random offsets. Set `sync={false}` for MUI's own
 * independent animation.
 *
 * @example
 * <Skeleton variant="text" width={160} />
 */
export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(
	function Skeleton(
		{ sync = true, syncDuration = 1400, animation = 'pulse', sx, ...props },
		ref
	) {
		const theme = useTheme();
		const frame = useSyncExternalStore(
			sync ? subscribeToClock : () => () => undefined,
			sync ? getClockSnapshot : getServerSnapshot,
			getServerSnapshot
		);

		const phase = sync ? (frame % syncDuration) / syncDuration : 0;
		const shouldSynchronize = sync && animation !== false;
		const synchronizedAnimation = shouldSynchronize ? false : animation;
		const synchronizedStyles = shouldSynchronize
			? getWaveStyles(theme, phase, animation)
			: undefined;

		return (
			<MuiSkeleton
				ref={ref}
				animation={synchronizedAnimation}
				sx={synchronizedStyles ? mergeSx(synchronizedStyles, sx) : sx}
				{...props}
			/>
		);
	}
);
