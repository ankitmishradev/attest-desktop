import type { IconProps } from '../typography';

export interface ListMenuProps {
	menu: ListMenuItem[];
	active: string;
	onSelect: (menu: string) => void;
}

export interface ListMenuItem {
	label: string;
	icon: IconProps['icon'];
}
