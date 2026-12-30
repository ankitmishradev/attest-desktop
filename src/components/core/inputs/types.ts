import type { ReactNode } from 'react';
import type { OutlinedInputProps } from '@mui/material';

import type { IconProps } from '../typography';

/** Props for `TextField`. Everything else is passed to the MUI `OutlinedInput`. */
export interface TextFieldProps extends Omit<
	OutlinedInputProps,
	'startAdornment' | 'endAdornment'
> {
	/** `filled` gives a borderless grey box; `outlined` (default) a bordered one. */
	variant?: 'outlined' | 'filled';
	/** Text shown above the input. */
	label?: string;
	/** Icon component shown before the label. */
	labelIcon?: IconProps['icon'];
	/** When false the value is shown as plain text instead of an input. Default true. */
	editable?: boolean;
	/** Short note on the right of the label, e.g. "Optional" or "0/50". */
	hint?: string;
	/** Colour of the hint; turns red automatically on error when there is no helper text. */
	hintColor?: string;
	/** Element placed at the end of the input, e.g. a show-password button. */
	endIcon?: ReactNode;
	/** Message below the input, typically the validation error. */
	helperText?: ReactNode;
	fullWidth?: boolean;
}
