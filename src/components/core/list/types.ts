import type { IconProps } from '../typography';

/** Props for `ListMenu`. */
export interface ListMenuProps {
	menu: ListMenuItem[];
	/** Label of the highlighted entry. */
	active: string;
	/** Called with the label of the entry the user clicked. */
	onSelect: (menu: string) => void;
}

/** One entry in a `ListMenu`. */
export interface ListMenuItem {
	/** Text shown and used as the entry's identity, so it must be unique in the list. */
	label: string;
	icon: IconProps['icon'];
}
