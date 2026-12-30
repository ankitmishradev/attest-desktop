import { type ButtonProps, Button as MuiButton } from '@mui/material';

import { config } from '@/src/config';

import { Spinner } from '../misc';

/**
 * MUI button that can show a spinner while work is in progress.
 * While `isLoading` is true the spinner replaces `startIcon` and the button is
 * disabled, so the action cannot be triggered twice.
 *
 * @example
 * <Button variant="contained" isLoading={isSaving} onClick={save}>
 *   Save
 * </Button>
 */
export const Button = ({
	isLoading,
	...props
}: ButtonProps & {
	/** Shows a spinner in place of the start icon and disables the button. */
	isLoading?: boolean;
}) => {
	return (
		<MuiButton
			size={props.size ?? 'medium'}
			{...props}
			disabled={props.disabled || isLoading}
			startIcon={
				isLoading ? (
					<Spinner
						size={props.size ?? 'medium'}
						sx={{ mr: config.measurements.gap.xs }}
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
