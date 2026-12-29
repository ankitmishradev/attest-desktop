import {
	type IconButtonProps,
	IconButton as MuiIconButton
} from '@mui/material';

export const IconButton = (props: IconButtonProps) => {
	return (
		<MuiIconButton size={props.size ?? 'medium'} color="primary" {...props}>
			{props.children}
		</MuiIconButton>
	);
};
