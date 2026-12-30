import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Calls go to the local main process, so retrying a failed call rarely helps and focus changes need no refetch.
const queryClient = new QueryClient({
	defaultOptions: {
		queries: { retry: false, refetchOnWindowFocus: false },
		mutations: { retry: false }
	}
});

/** Enables `useDesktopQuery` and `useDesktopMutation` for the components inside it. Place it once, at the root. */
export const QueryProvider = ({ children }: { children: ReactNode }) => (
	<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);
