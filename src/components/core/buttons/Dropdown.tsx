import {
	Box,
	FormControl,
	InputLabel,
	MenuItem,
	Select,
	type SxProps,
	type Theme
} from '@mui/material';
import type { ReactNode } from 'react';

import { ChevronDownIcon, ChevronUpIcon } from '@/src/components/icons';

import { Icon } from '../typography';

const DropdownIcon = ({ className }: { className?: string }) => {
	const isOpen = className?.includes('MuiSelect-iconOpen') ?? false;

	return (
		<Box className={className} sx={{ display: 'inline-flex', mr: 0.25 }}>
			<Icon
				icon={ChevronUpIcon}
				secondaryIcon={ChevronDownIcon}
				animation="spin"
				current={isOpen ? 0 : 1}
			/>
		</Box>
	);
};

export const Dropdown = <T,>({
	label,
	value,
	options,
	builder,
	onChange,
	sx
}: {
	label: string;
	value: string;
	options: T[];
	builder: (option: T) => ReactNode;
	onChange: (value: T) => void;
	sx?: SxProps<Theme>;
}) => {
	const id = `dropdown-${label.toLowerCase().replace(/\s+/g, '-')}`;

	return (
		<FormControl size="small" sx={sx}>
			<InputLabel id={id}>{label}</InputLabel>
			<Select
				IconComponent={DropdownIcon}
				labelId={id}
				value={value}
				label={label}
				onChange={(e) =>
					onChange(options[e.target.value as unknown as number])
				}
				displayEmpty
			>
				{options.map((option, index) => (
					<MenuItem key={index} value={index}>
						{builder(option)}
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
};
