import { CancelIcon, TickIcon } from '@/src/components/icons';

import { Icon } from '../typography';

/**
 * Shows a green tick for `true` and a red cross for `false`; handy in tables
 * for yes/no values.
 *
 * @example
 * <ValueToIcon isTrue={user.isActive} />
 */
export const ValueToIcon = ({ isTrue }: { isTrue: boolean }) => {
	return (
		<Icon
			icon={isTrue ? TickIcon : CancelIcon}
			color={isTrue ? 'success.main' : 'error.main'}
		/>
	);
};
