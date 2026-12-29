import type { CSSProperties, PaletteOptions } from '@mui/material';
import { CHART_COLORS, RADIUS } from './variables';

export const clipText = (numberOfLines: number): CSSProperties => {
	return {
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		display: '-webkit-box',
		WebkitLineClamp: `${numberOfLines}`,
		WebkitBoxOrient: 'vertical',
		whiteSpace: 'normal',
		overflowWrap: 'anywhere'
	};
};

export const applyTransition = (
	properties: string | string[],
	duration = 320,
	easing: CSSProperties['transitionTimingFunction'] = 'ease',
	delay = 0
): string => {
	const transitionProperties = Array.isArray(properties)
		? properties
		: [properties];

	return transitionProperties
		.map((property) => `${property} ${duration}ms ${easing} ${delay}ms`)
		.join(', ');
};

export const getCustomTheme = (palette: PaletteOptions) => ({
	border: `1px solid ${palette.divider}`,
	borderRadius: `${RADIUS}px`
});

export const getStatusColor = (status: string) => {
	const normalizedStatus = status.trim().toLowerCase();

	if (
		normalizedStatus.includes('done') ||
		normalizedStatus.includes('closed') ||
		normalizedStatus.includes('resolved') ||
		normalizedStatus.includes('completed')
	) {
		return '#52b96a';
	}

	if (
		normalizedStatus.includes('in progress') ||
		normalizedStatus.includes('in development') ||
		normalizedStatus.includes('ready for testing') ||
		normalizedStatus.includes('in testing') ||
		normalizedStatus.includes('in use')
	) {
		return '#38bdf8';
	}

	if (
		normalizedStatus.includes('blocked') ||
		normalizedStatus.includes('hold') ||
		normalizedStatus.includes('waiting')
	) {
		return '#f5a000';
	}

	if (
		normalizedStatus.includes('new') ||
		normalizedStatus.includes('open') ||
		normalizedStatus.includes('todo') ||
		normalizedStatus.includes('ready') ||
		normalizedStatus.includes('refinement')
	) {
		return '#71717a';
	}

	if (
		normalizedStatus.includes('fail') ||
		normalizedStatus.includes('cancel') ||
		normalizedStatus.includes('rejected')
	) {
		return '#d62828';
	}

	return '#3D7DBF';
};

export const getTestTypeColor = (testType: string) => {
	const normalizedTestType = testType.trim().toLowerCase();

	if (normalizedTestType.includes('cucumber')) {
		return CHART_COLORS[0];
	}
	return CHART_COLORS[1];
};

export const getSeverityColor = (severity: string) => {
	const normalizedSeverity = severity.trim().toLowerCase();
	switch (normalizedSeverity) {
		case 'blocker':
			return '#8E1F1F';
		case 'critical':
			return '#C4453A';
		case 'major':
			return '#C98A2C';
		case 'minor':
			return '#3D7DBF';
		case 'trivial':
			return '#7C8798';
		default:
			return '#C98A2C';
	}
};

export const getPriorityColor = (priority: string) => {
	const normalizedPriority = priority.trim().toLowerCase();

	switch (normalizedPriority) {
		case 'critical':
			return '#C4453A';
		case 'high':
			return '#C98A2C';
		case 'medium':
			return '#3D7DBF';
		case 'low':
			return '#7C8798';
		default:
			return '#3D7DBF';
	}
};
