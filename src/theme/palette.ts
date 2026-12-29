import type { PaletteOptions } from '@mui/material';

import { ACCENT_COLOR, PRIMARY_SCALE } from './variables';

export const lightPalette: PaletteOptions = {
	mode: 'light',

	primary: {
		main: PRIMARY_SCALE[600],
		light: PRIMARY_SCALE[500],
		dark: PRIMARY_SCALE[700],
		contrastText: '#efefef'
	},
	secondary: {
		main: PRIMARY_SCALE[50],
		light: '#ffffff',
		dark: PRIMARY_SCALE[200],
		contrastText: '#1f2f44'
	},

	accent: ACCENT_COLOR,

	background: {
		default: '#f9f9fb',
		paper: '#ffffff',
		dark: '#F5F7F8'
	},

	grey: {
		50: '#fafafa',
		100: '#f2f2f3',
		200: '#e5e5e8',
		300: '#d4d4d8',
		400: '#a1a1aa',
		500: '#71717a',
		600: '#52525b',
		700: '#3f3f46',
		800: '#27272a',
		900: '#18181b'
	},

	success: {
		main: '#1a8f3d',
		light: '#52b96a',
		dark: '#0f5e28',
		contrastText: '#ffffff'
	},

	warning: {
		main: '#f5a000',
		light: '#ffbe4d',
		dark: '#b37200',
		contrastText: '#ffffff'
	},

	error: {
		main: '#d62828',
		light: '#f25c54',
		dark: '#8d1111',
		contrastText: '#ffffff'
	},

	info: {
		main: '#2564eb',
		light: '#38bdf8',
		dark: '#075985',
		contrastText: '#ffffff'
	},

	divider: 'rgba(0,0,0,0.08)',

	action: {
		hover: 'rgba(0,0,0,0.04)',
		selected: 'rgba(0,0,0,0.08)',
		disabled: 'rgba(0,0,0,0.3)',
		disabledBackground: 'rgba(0,0,0,0.06)',
		focus: 'rgba(0,0,0,0.12)',
		active: 'rgba(0,0,0,0.6)'
	},

	text: {
		primary: '#18181b',
		secondary: '#52525b',
		disabled: 'rgba(0,0,0,0.38)'
	}
};

export const darkPalette: PaletteOptions = {
	mode: 'dark',

	primary: {
		main: PRIMARY_SCALE[400],
		light: PRIMARY_SCALE[300],
		dark: PRIMARY_SCALE[500],
		contrastText: '#0f1f33'
	},

	secondary: {
		main: PRIMARY_SCALE[900],
		light: PRIMARY_SCALE[800],
		dark: PRIMARY_SCALE[950],
		contrastText: '#eaf1ff'
	},

	accent: ACCENT_COLOR,

	background: {
		default: '#0f0f11',
		paper: '#19191d',
		dark: '#111112'
	},

	grey: {
		50: '#18181b',
		100: '#27272a',
		200: '#3f3f46',
		300: '#52525b',
		400: '#71717a',
		500: '#a1a1aa',
		600: '#d4d4d8',
		700: '#e5e5e8',
		800: '#f2f2f3',
		900: '#fafafa'
	},

	success: {
		main: '#52b96a',
		light: '#7bd389',
		dark: '#2f7d4f',
		contrastText: '#ffffff'
	},

	warning: {
		main: '#ffbe4d',
		light: '#ffd27a',
		dark: '#b37200',
		contrastText: '#000000'
	},

	error: {
		main: '#f25c54',
		light: '#ff7b72',
		dark: '#8d1111',
		contrastText: '#ffffff'
	},

	info: {
		main: '#38bdf8',
		light: '#7dd3fc',
		dark: '#075985',
		contrastText: '#000000'
	},

	divider: 'rgba(255,255,255,0.12)',

	action: {
		hover: 'rgba(255,255,255,0.08)',
		selected: 'rgba(255,255,255,0.16)',
		disabled: 'rgba(255,255,255,0.3)',
		disabledBackground: 'rgba(255,255,255,0.12)',
		focus: 'rgba(255,255,255,0.2)',
		active: '#ffffff'
	},

	text: {
		primary: '#cfcfcf',
		secondary: 'rgba(255,255,255,0.7)',
		disabled: 'rgba(255,255,255,0.5)'
	}
};

export const getPalette = (theme: 'dark' | 'light'): PaletteOptions =>
	theme === 'light' ? lightPalette : darkPalette;
