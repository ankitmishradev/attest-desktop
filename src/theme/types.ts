export interface CustomTheme {
	border: string;
	borderRadius: string;
}

declare module '@mui/material/styles' {
	interface Palette {
		accent: Palette['primary'];
	}

	interface PaletteOptions {
		accent?: PaletteOptions['primary'];
	}

	interface TypeBackground {
		dark: string;
	}

	interface Theme {
		custom: CustomTheme;
	}

	interface ThemeOptions {
		custom?: CustomTheme;
	}
}
