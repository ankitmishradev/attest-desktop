import { CircularProgress, type SxProps, type Theme } from '@mui/material';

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
