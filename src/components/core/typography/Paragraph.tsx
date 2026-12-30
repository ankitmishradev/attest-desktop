import type { ReactNode } from 'react';
import { Box, Typography, type TypographyVariant } from '@mui/material';

/**
 * Optional bold title followed by secondary-coloured body text.
 * Give `body` (or children) an array to render a bulleted list instead.
 *
 * @example
 * <Paragraph title="Requirements" body={['Node 26', 'npm 11']} />
 */
export const Paragraph = ({
	title,
	titleVariant,
	body,
	children,
	gutterBottom,
	disableBullets
}: {
	title?: string;
	titleVariant?: TypographyVariant;
	body?: ReactNode | ReactNode[];
	children?: ReactNode;
	gutterBottom?: boolean;
	disableBullets?: boolean;
}) => {
	const content = body ?? children;

	return (
		<Box sx={{ mb: gutterBottom ? 2 : 0 }}>
			{title && (
				<Typography
					variant={titleVariant || 'body1'}
					gutterBottom
					sx={{ fontWeight: 600 }}
				>
					{title}
				</Typography>
			)}

			{Array.isArray(content) ? (
				<Box
					component="ul"
					sx={{
						color: 'text.secondary',
						listStyleType: disableBullets ? 'none' : 'disc',
						pl: disableBullets ? 0 : 2
					}}
				>
					{content.map((item, index) => (
						<Typography
							variant="body2"
							component="li"
							key={index}
							sx={{ mb: 0.3 }}
						>
							{item}
						</Typography>
					))}
				</Box>
			) : (
				<Typography variant="body2" color="textSecondary">
					{content}
				</Typography>
			)}
		</Box>
	);
};
