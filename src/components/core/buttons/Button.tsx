import { AppConfig } from '@/src/config';
import { type ButtonProps, Button as MuiButton } from '@mui/material';
import { Spinner } from '../../misc';

export const Button = (props: ButtonProps & { isLoading?: boolean }) => {
	return (
		<MuiButton
			size={props.size ?? 'medium'}
			{...props}
			startIcon={
				props.isLoading ? (
					<Spinner
						size={props.size ?? 'medium'}
						sx={{ mr: AppConfig.measurements.gap.xs }}
					/>
				) : (
					props.startIcon
				)
			}
		>
			{props.children}
		</MuiButton>
	);
};
