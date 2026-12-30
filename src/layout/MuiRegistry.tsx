import { type ReactNode, useState } from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';

/** Sets up the Emotion style cache so MUI styles load before other CSS. */
export function MuiRegistry({ children }: { children: ReactNode }) {
	const [cache] = useState(() => {
		const cache = createCache({ key: 'mui', prepend: true });
		cache.compat = true;
		return cache;
	});

	return <CacheProvider value={cache}>{children}</CacheProvider>;
}
