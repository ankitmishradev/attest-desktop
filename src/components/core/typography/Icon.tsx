import { Box } from '@mui/material';

import { config } from '@/src/config';

import type { IconProps } from './types';

/**
 * Renders an icon component at a standard size and colour.
 * Pass `secondaryIcon` to switch between two icons (for example a chevron
 * that points up or down): `current` picks which one shows (0 = `icon`,
 * 1 = `secondaryIcon`) and `animation` controls how it transitions.
 *
 * @example
 * <Icon icon={SearchIcon} size="small" color="text.secondary" />
 *
 * @example
 * <Icon icon={ChevronUpIcon} secondaryIcon={ChevronDownIcon} current={isOpen ? 0 : 1} animation="spin" />
 */
export const Icon = ({
	icon: Icon,
	secondaryIcon: SecondaryIcon,
	current = 0,
	animation = 'none',
	size = 'regular',
	color,
	sx,
	fill = 'none'
}: IconProps) => {
	const sizeValue =
		typeof size === 'number'
			? size
			: (config.measurements.iconSize[size] ??
				config.measurements.iconSize.regular);

	if (!SecondaryIcon) {
		return (
			<Box
				component={Icon}
				sx={{
					width: sizeValue,
					height: sizeValue,
					color: color || 'inherit',
					flexShrink: 0,
					...sx
				}}
				fill={fill}
			/>
		);
	}

	const isPrimaryVisible = current === 0;

	const getPrimaryTransform = () => {
		if (animation === 'flipH')
			return isPrimaryVisible ? 'rotateY(0deg)' : 'rotateY(90deg)';
		if (animation === 'flipV')
			return isPrimaryVisible ? 'rotateX(0deg)' : 'rotateX(90deg)';
		if (animation === 'spin' || animation === 'spinBubble') {
			return isPrimaryVisible
				? 'rotate(0deg) scale(1)'
				: 'rotate(180deg) scale(0.9)';
		}
		if (animation === 'slideLeft') {
			return isPrimaryVisible
				? 'translateX(0px) scale(1)'
				: 'translateX(-36%) scale(0.96)';
		}
		if (animation === 'slideRight') {
			return isPrimaryVisible
				? 'translateX(0px) scale(1)'
				: 'translateX(36%) scale(0.96)';
		}
		if (animation === 'slideUp') {
			return isPrimaryVisible
				? 'translateY(0px) scale(1)'
				: 'translateY(-36%) scale(0.96)';
		}
		if (animation === 'slideDown') {
			return isPrimaryVisible
				? 'translateY(0px) scale(1)'
				: 'translateY(36%) scale(0.96)';
		}
		if (animation === 'bubble' || animation === 'bubbleFade') {
			return isPrimaryVisible ? 'scale(1)' : 'scale(0.55)';
		}

		return 'scale(1)';
	};

	const getSecondaryTransform = () => {
		if (animation === 'flipH')
			return isPrimaryVisible ? 'rotateY(-90deg)' : 'rotateY(0deg)';
		if (animation === 'flipV')
			return isPrimaryVisible ? 'rotateX(-90deg)' : 'rotateX(0deg)';
		if (animation === 'spin' || animation === 'spinBubble') {
			return isPrimaryVisible
				? 'rotate(-180deg) scale(0.9)'
				: 'rotate(0deg) scale(1)';
		}
		if (animation === 'slideLeft') {
			return isPrimaryVisible
				? 'translateX(36%) scale(0.96)'
				: 'translateX(0px) scale(1)';
		}
		if (animation === 'slideRight') {
			return isPrimaryVisible
				? 'translateX(-36%) scale(0.96)'
				: 'translateX(0px) scale(1)';
		}
		if (animation === 'slideUp') {
			return isPrimaryVisible
				? 'translateY(36%) scale(0.96)'
				: 'translateY(0px) scale(1)';
		}
		if (animation === 'slideDown') {
			return isPrimaryVisible
				? 'translateY(-36%) scale(0.96)'
				: 'translateY(0px) scale(1)';
		}
		if (animation === 'bubble' || animation === 'bubbleFade') {
			return isPrimaryVisible ? 'scale(0.55)' : 'scale(1)';
		}

		return 'scale(1)';
	};

	const usesFade =
		animation === 'fade' ||
		animation === 'bubble' ||
		animation === 'bubbleFade' ||
		animation === 'spinBubble' ||
		animation === 'slideLeft' ||
		animation === 'slideRight' ||
		animation === 'slideUp' ||
		animation === 'slideDown';

	return (
		<Box
			sx={{
				width: sizeValue,
				height: sizeValue,
				color: color || 'inherit',
				flexShrink: 0,
				position: 'relative',
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'center',
				perspective:
					animation === 'flipH' || animation === 'flipV'
						? 420
						: undefined,
				...sx
			}}
		>
			<Box
				component={Icon}
				fill={fill}
				sx={{
					position: 'absolute',
					inset: 0,
					width: '100%',
					height: '100%',
					color: 'inherit',
					opacity: isPrimaryVisible ? 1 : usesFade ? 0 : 1,
					transform: getPrimaryTransform(),
					transformOrigin: 'center',
					transition: 'transform 320ms ease, opacity 260ms ease',
					backfaceVisibility: 'hidden'
				}}
			/>

			<Box
				component={SecondaryIcon}
				fill={fill}
				sx={{
					position: 'absolute',
					inset: 0,
					width: '100%',
					height: '100%',
					color: 'inherit',
					opacity: isPrimaryVisible ? (usesFade ? 0 : 1) : 1,
					transform: getSecondaryTransform(),
					transformOrigin: 'center',
					transition: 'transform 320ms ease, opacity 260ms ease',
					backfaceVisibility: 'hidden'
				}}
			/>
		</Box>
	);
};
