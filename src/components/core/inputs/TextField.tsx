import {
	Box,
	FormControl,
	FormHelperText,
	InputAdornment,
	InputLabel,
	OutlinedInput,
	Stack,
	Typography,
	useTheme
} from '@mui/material';

import { AppConfig } from '@/src/config';

import { Icon } from '../typography';
import type { TextFieldProps } from './types';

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
	...props
}: TextFieldProps) => {
	const theme = useTheme();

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
					spacing={AppConfig.measurements.gap.xs}
					sx={{
						justifyContent: 'space-between',
						alignItems: 'center',
						mb: AppConfig.measurements.gap.xs
					}}
				>
					<Stack
						direction="row"
						spacing={AppConfig.measurements.gap.xs}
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
					sx={inputSx}
					{...props}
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
							(props.value as string).length > 0
								? undefined
								: {
										fontStyle: 'italic',
										fontWeight: 400,
										color: theme.palette.text.disabled
									}
						}
					>
						{(props.value as string).length > 0
							? (props.value as string)
							: AppConfig.labels.misc.emptyFormFieldValue}
					</Typography>
				</Box>
			)}

			{helperText && <FormHelperText>{helperText}</FormHelperText>}
		</FormControl>
	);
};
