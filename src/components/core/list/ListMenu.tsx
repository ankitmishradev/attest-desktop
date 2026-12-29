import {
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Typography,
	useTheme
} from '@mui/material';

import { Icon } from '../typography';
import type { ListMenuProps } from './types';

export const ListMenu = ({ menu, active, onSelect }: ListMenuProps) => {
	const theme = useTheme();

	return (
		<List disablePadding>
			{menu.map((item) => {
				const isSelected = item.label === active;

				return (
					<ListItemButton
						key={item.label}
						selected={isSelected}
						onClick={() => onSelect(item.label)}
					>
						<ListItemIcon>
							<Icon
								icon={item.icon}
								sx={{
									color: isSelected
										? theme.palette.primary.main
										: 'inherit'
								}}
							/>
						</ListItemIcon>

						<ListItemText
							primary={
								<Typography
									variant="button"
									color={isSelected ? 'primary' : 'inherit'}
									sx={{ fontWeight: 500 }}
								>
									{item.label}
								</Typography>
							}
							disableTypography
						/>
					</ListItemButton>
				);
			})}
		</List>
	);
};
