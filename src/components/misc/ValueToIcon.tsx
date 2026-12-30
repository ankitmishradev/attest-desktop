import { CancelIcon, TickIcon } from '@/src/components/icons';

import { Icon } from '../core/typography';

export const ValueToIcon = ({ isTrue }: { isTrue: boolean }) => {
	return (
		<Icon
			icon={isTrue ? TickIcon : CancelIcon}
			color={isTrue ? 'success.main' : 'error.main'}
		/>
	);
};
