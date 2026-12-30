import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { store } from '../../store/store';

/** Wraps the app so every component inside can read and change the store. Place it once, at the root. */
export const StoreProvider = ({ children }: { children: ReactNode }) => (
	<Provider store={store}>{children}</Provider>
);
