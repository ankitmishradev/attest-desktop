import { useId } from 'react';
import {
	Box,
	FormControl,
	FormHelperText,
	InputAdornment,
	InputLabel,
	OutlinedInput,
	Stack,
	type SxProps,
	type Theme,
	Typography,
	useTheme
} from '@mui/material';

import { config } from '@/src/config';

import { Icon } from '../typography';
import type { TextFieldProps } from './types';

/**
 * Single-line text input with an optional label (and label icon), a hint on
 * the right of the label, an end icon and helper text underneath.
 * With `editable={false}` it shows the value as plain text, or the configured
 * "empty value" label when there is none.
 *
 * @example
 * <TextField
 *   label="Email"
 *   hint="Required"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   error={Boolean(emailError)}
 *   helperText={emailError}
 * />
 */
export const TextField = ({
	label,
	labelIcon,
	editable = true,
	hint,
	hintColor,
	endIcon,
	helperText,
	fullWidth,
	variant = 'outlined',
	sx,
	...props
}: TextFieldProps) => {
	const theme = useTheme();
	const generatedId = useId();
	const inputId = props.id ?? generatedId;

	const isInputDisabled = Boolean(props.disabled || !editable);
	const isInputReadOnly = Boolean(props.readOnly || isInputDisabled);
	const labelColor = isInputReadOnly
		? theme.palette.text.secondary
		: theme.palette.text.primary;
	const hintTextColor =
		props.error && !helperText ? 'error' : (hintColor ?? 'textSecondary');

	const readOnlyInputSx = isInputReadOnly
		? {
				bgcolor: theme.palette.action.hover,
				'& .MuiOutlinedInput-input.Mui-disabled': {
					WebkitTextFillColor: theme.palette.text.primary,
					opacity: 1
				}
			}
		: undefined;

	const textValue =
		typeof props.value === 'string' || typeof props.value === 'number'
			? String(props.value)
			: '';

	const isFilledVariant = variant === 'filled';

	const inputSx = {
		fontSize: theme.typography.subtitle2.fontSize,

		...(isFilledVariant
			? {
					bgcolor: theme.palette.action.hover,
					borderRadius: 1,
					'& .MuiOutlinedInput-notchedOutline': {
						border: 'none'
					},
					'&:hover .MuiOutlinedInput-notchedOutline': {
						border: 'none'
					},
					'&.Mui-focused .MuiOutlinedInput-notchedOutline': {
						border: 'none'
					},
					'&.Mui-focused': {
						bgcolor: theme.palette.action.selected
					}
				}
			: readOnlyInputSx)
	};

	return (
		<FormControl
			fullWidth={fullWidth}
			error={props.error}
			disabled={props.disabled}
			variant={variant}
		>
			{(label || hint) && (
				<Stack
					direction="row"
					spacing={config.measurements.gap.xs}
					sx={{
						justifyContent: 'space-between',
						alignItems: 'center',
						mb: config.measurements.gap.xs
					}}
				>
					<Stack
						direction="row"
						spacing={config.measurements.gap.xs}
						sx={{ alignItems: 'center' }}
					>
						{labelIcon && (
							<Icon
								icon={labelIcon}
								sx={{
									color: props.error
										? theme.palette.error.main
										: isInputDisabled
											? theme.palette.text.disabled
											: undefined
								}}
							/>
						)}

						{label && (
							<InputLabel
								shrink
								htmlFor={inputId}
								sx={{
									position: 'static',
									transform: 'none',
									maxWidth: '100%',
									overflow: 'visible',
									textOverflow: 'unset',
									whiteSpace: 'normal',
									color: labelColor,
									fontSize:
										theme.typography.subtitle2.fontSize,
									fontWeight: 500
								}}
							>
								{label}
							</InputLabel>
						)}
					</Stack>

					{hint && (
						<Typography variant="caption" color={hintTextColor}>
							{hint}
						</Typography>
					)}
				</Stack>
			)}

			{editable ? (
				<OutlinedInput
					size="small"
					{...props}
					id={inputId}
					sx={[
						inputSx,
						...((Array.isArray(sx) ? sx : [sx]) as Extract<
							SxProps<Theme>,
							readonly unknown[]
						>)
					]}
					disabled={isInputDisabled}
					readOnly={isInputReadOnly}
					endAdornment={
						endIcon ? (
							<InputAdornment position="end">
								{endIcon}
							</InputAdornment>
						) : undefined
					}
				/>
			) : (
				<Box>
					<Typography
						variant="subtitle2"
						color={theme.palette.text.primary}
						sx={
							textValue.length > 0
								? undefined
								: {
										fontStyle: 'italic',
										fontWeight: 400,
										color: theme.palette.text.disabled
									}
						}
					>
						{textValue.length > 0 ? textValue : ''}
					</Typography>
				</Box>
			)}

			{helperText && <FormHelperText>{helperText}</FormHelperText>}
		</FormControl>
	);
};
