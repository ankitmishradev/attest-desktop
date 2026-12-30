import { Chip as MuiChip, type ChipProps } from '@mui/material';

import { Icon, type IconProps } from '../core/typography';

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
