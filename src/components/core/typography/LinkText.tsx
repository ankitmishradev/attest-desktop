import { Link as RouterLink } from 'react-router-dom';
import { Link as MuiLink, Typography } from '@mui/material';

import type { LinkTextProps, LinkType } from './types';

/**
 * Text link. Pass `to` for navigation inside the app (router link) or `href`
 * for an external address. Exactly one of the two must be given.
 *
 * @example
 * <LinkText to="/settings">Settings</LinkText>
 * <LinkText href="https://example.com">Docs</LinkText>
 */
export const LinkText = <T extends LinkType>(props: LinkTextProps<T>) => {
	if ('to' in props) {
		// Styling props belong to the wrapper, not the router link's <a> element.
		const {
			to,
			variant: _variant,
			align: _align,
			sx: _sx,
			...rest
		} = props;

		return (
			<Typography
				variant={props.variant || 'subtitle2'}
				color="primary"
				component="span"
				sx={{
					textAlign: props.align,
					':hover': { textDecoration: 'underline' },
					...props.sx
				}}
			>
				<RouterLink
					to={to!}
					{...rest}
					style={{ textDecoration: 'none', color: 'inherit' }}
				>
					{props.children}
				</RouterLink>
			</Typography>
		);
	}

	const { href, ...rest } = props;

	return (
		<MuiLink
			href={href}
			variant={props.variant || 'subtitle2'}
			color="primary"
			underline="hover"
			{...rest}
		>
			{props.children}
		</MuiLink>
	);
};
