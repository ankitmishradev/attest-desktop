import { useMemo, type ReactNode } from 'react';
import {
	CssBaseline,
	ThemeProvider as MuiThemeProvider,
	useMediaQuery
} from '@mui/material';

import { getTheme } from '@/src/theme';

/** Applies the MUI theme (light or dark, following the OS) to the app. */
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
	const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');

	const theme = useMemo(
		() => getTheme(prefersDark ? 'dark' : 'light'),
		[prefersDark]
	);

	return (
		<MuiThemeProvider theme={theme}>
			<CssBaseline />
			{children}
		</MuiThemeProvider>
	);
};
