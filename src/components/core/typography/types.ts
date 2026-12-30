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

/** Props for `Icon`. */
export interface IconProps {
	/** Icon component, e.g. `SearchIcon`. */
	icon: React.ElementType;
	/** Second icon to switch to; enables `current` and `animation`. */
	secondaryIcon?: React.ElementType;
	/** Which icon shows: 0 = `icon`, 1 = `secondaryIcon`. Default 0. */
	current?: 0 | 1;
	/** How the switch between the two icons looks. Default `none`. */
	animation?: IconAnimation;
	/** A named size from the config, or a number of pixels. Default `regular`. */
	size?: IconSize | number;
	/** Any theme colour path (`error.main`) or CSS colour. Defaults to the text colour. */
	color?: string;
	sx?: SxProps<Theme>;
	/** SVG fill. Default `none` (outline icons). */
	fill?: string;
}

/** `internal` links use the router (`to`); `external` links use a plain address (`href`). */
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
