import type {
	SxProps,
	Theme,
	TypographyVariant,
	LinkProps as MuiLinkProps
} from '@mui/material';

import type { LinkProps as RouterLinkProps } from 'react-router-dom';

type IconSize = 'small' | 'regular' | 'large' | 'xLarge';

export type IconAnimation =
	| 'spin'
	| 'bubble'
	| 'fade'
	| 'flipH'
	| 'flipV'
	| 'spinBubble'
	| 'bubbleFade'
	| 'slideLeft'
	| 'slideRight'
	| 'slideUp'
	| 'slideDown'
	| 'none';

export interface IconProps {
	icon: React.ElementType;
	secondaryIcon?: React.ElementType;
	current?: 0 | 1;
	animation?: IconAnimation;
	size?: IconSize | number;
	color?: string;
	sx?: SxProps<Theme>;
	fill?: string;
}

export type LinkType = 'internal' | 'external';

export type LinkTextProps<T extends LinkType> = T extends 'internal'
	? {
			to: RouterLinkProps['to'];
			variant?: TypographyVariant;
			align?: 'inherit' | 'left' | 'center' | 'right' | 'justify';
			href?: never;
			sx?: SxProps<Theme>;
		} & Omit<RouterLinkProps, 'to'>
	: {
			href: string;
			to?: never;
			variant?: TypographyVariant;
		} & Omit<MuiLinkProps, 'href'>;
