import {
	type IconButtonProps,
	IconButton as MuiIconButton
} from '@mui/material';

/**
 * Round button that holds a single icon. Defaults to the primary colour and
 * medium size; any MUI `IconButton` prop overrides those defaults.
 *
 * @example
 * <IconButton aria-label="Search" onClick={openSearch}>
 *   <Icon icon={SearchIcon} />
 * </IconButton>
 */
export const IconButton = (props: IconButtonProps) => {
	return (
		<MuiIconButton size={props.size ?? 'medium'} color="primary" {...props}>
			{props.children}
		</MuiIconButton>
	);
};
