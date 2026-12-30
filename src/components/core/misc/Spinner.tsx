import { CircularProgress, type SxProps, type Theme } from '@mui/material';

/**
 * Small circular loading indicator that takes the colour of the surrounding
 * text, so it fits inside buttons. `size` is 16px, 18px or 22px.
 *
 * @example
 * <Spinner size="small" />
 */
export const Spinner = ({
	size,
	sx
}: {
	size?: 'small' | 'medium' | 'large';
	sx?: SxProps<Theme>;
}) => {
	const resolvedSize = size === 'small' ? 16 : size === 'medium' ? 18 : 22;

	return <CircularProgress size={resolvedSize} color="inherit" sx={sx} />;
};
