import { Link as RouterLink } from 'react-router-dom';
import { Link as MuiLink, Typography } from '@mui/material';

import type { LinkTextProps, LinkType } from './types';

export const LinkText = <T extends LinkType>(props: LinkTextProps<T>) => {
	if ('to' in props) {
		const { to, ...rest } = props;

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
