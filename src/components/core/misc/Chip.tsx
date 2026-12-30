import { Chip as MuiChip, type ChipProps } from '@mui/material';

import { Icon, type IconProps } from '../typography';

/**
 * Small rounded tag for a status or category, with an optional leading icon
 * sized to match the chip.
 *
 * @example
 * <Chip label="Passed" icon={TickIcon} color="success" size="small" />
 */
export const Chip = ({
	label,
	icon,
	size,
	color,
	variant,
	sx
}: {
	label: string;
	icon?: IconProps['icon'];
	size?: ChipProps['size'];
	color?: ChipProps['color'];
	variant?: ChipProps['variant'];
	sx?: ChipProps['sx'];
}) => {
	return (
		<MuiChip
			label={label}
			icon={icon && <Icon icon={icon} size={size as IconProps['size']} />}
			size={size}
			color={color}
			variant={variant}
			sx={{
				pl: icon ? 1 : 0,
				...sx
			}}
		/>
	);
};
