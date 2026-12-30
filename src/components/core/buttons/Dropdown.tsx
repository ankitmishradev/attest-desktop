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

/** Chevron that flips up or down depending on whether the menu is open (MUI passes the open state through `className`). */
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

/**
 * Compact select box for choosing one item from a list of any type.
 * `value` is the selected option itself (compared by identity, or by `isEqual`
 * when options are rebuilt on each render), and `onChange` returns the chosen option.
 *
 * @example
 * <Dropdown
 *   label="Theme"
 *   value={current}
 *   options={themes}
 *   builder={(theme) => theme.name}
 *   onChange={setCurrent}
 * />
 */
export const Dropdown = <T,>({
	label,
	value,
	options,
	builder,
	onChange,
	isEqual = Object.is,
	sx
}: {
	/** Text shown as the field label; also used to build the element id. */
	label: string;
	/** The selected option, or `undefined` when nothing is selected. */
	value: T | undefined;
	options: T[];
	/** Turns one option into what the menu shows for it. */
	builder: (option: T) => ReactNode;
	onChange: (value: T) => void;
	/** How to match `value` to an option. Default: same object or primitive value. */
	isEqual?: (a: T, b: T) => boolean;
	sx?: SxProps<Theme>;
}) => {
	const id = `dropdown-${label.toLowerCase().replace(/\s+/g, '-')}`;
	const selectedIndex =
		value === undefined
			? -1
			: options.findIndex((option) => isEqual(option, value));

	return (
		<FormControl size="small" sx={sx}>
			<InputLabel id={id}>{label}</InputLabel>
			<Select
				IconComponent={DropdownIcon}
				labelId={id}
				value={selectedIndex >= 0 ? selectedIndex : ''}
				label={label}
				onChange={(e) => {
					const option = options[Number(e.target.value)];
					if (option !== undefined) onChange(option);
				}}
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
