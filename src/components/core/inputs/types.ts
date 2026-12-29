import type { ReactNode } from 'react';
import type { OutlinedInputProps } from '@mui/material';

import type { IconProps } from '../typography';

export interface TextFieldProps extends Omit<
	OutlinedInputProps,
	'startAdornment' | 'endAdornment'
> {
	variant?: 'outlined' | 'filled';
	label?: string;
	labelIcon?: IconProps['icon'];
	editable?: boolean;
	hint?: string;
	hintColor?: string;
	endIcon?: ReactNode;
	helperText?: ReactNode;
	fullWidth?: boolean;
}
