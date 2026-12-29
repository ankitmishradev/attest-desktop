import { createTheme, type SimplePaletteColorOptions } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { getPalette } from './palette';
import { NO_SHADOWS, RADIUS } from './variables';
import { getCustomTheme } from './methods';

export const getTheme = (theme: 'dark' | 'light') => {
	const palette = getPalette(theme);

	const tooltipBg =
		palette.mode === 'dark'
			? alpha(palette.background?.paper ?? '#1f1f20', 0.98)
			: alpha('#111827', 0.92);
	const tooltipBorder =
		palette.mode === 'dark'
			? alpha('#ffffff', 0.18)
			: alpha('#111827', 0.14);

	const currentTheme = createTheme({
		palette: palette,

		typography: {
			fontFamily: '"Inter", "Segoe UI", sans-serif',
			h1: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 700 },
			h2: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 700 },
			h3: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 600 },
			h4: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 600 },
			h5: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 600 },
			h6: { fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 600 },
			subtitle1: { fontWeight: 600 },
			subtitle2: { fontWeight: 600 },
			button: { textTransform: 'none' }
		},

		shape: {
			borderRadius: RADIUS
		},

		components: {
			MuiButton: {
				styleOverrides: {
					root: {
						borderRadius: 8
					}
				}
			},
			MuiSelect: {
				defaultProps: {
					MenuProps: {
						slotProps: {
							paper: {
								sx: {
									border: `1px solid ${palette.divider}`
								}
							}
						}
					}
				}
			},
			MuiTableCell: {
				styleOverrides: {
					head: {
						fontWeight: 700,
						fontFamily: '"Sora", "Inter", sans-serif',
						fontSize: '0.72rem',
						letterSpacing: '0.04em',
						textTransform: 'uppercase',
						color: (palette.primary as SimplePaletteColorOptions)
							.light,
						backgroundColor: palette.background?.paper
					}
				}
			},
			MuiCard: {
				styleOverrides: {
					root: {
						border: `1px solid ${palette.divider}`,
						boxShadow: 'none'
					}
				}
			},
			MuiTooltip: {
				defaultProps: {
					arrow: true
				},
				styleOverrides: {
					tooltip: {
						backgroundColor: tooltipBg,
						color:
							palette.mode === 'dark'
								? palette.text?.primary
								: '#f9fafb',
						border: `1px solid ${tooltipBorder}`,
						borderRadius: 8,
						fontSize: '0.78rem',
						fontWeight: 500,
						padding: '4px 6px',
						boxShadow:
							palette.mode === 'dark'
								? '0 10px 26px rgba(0, 0, 0, 0.45)'
								: '0 10px 26px rgba(15, 23, 42, 0.16)'
					},
					arrow: {
						color: tooltipBg,
						'&::before': {
							border: `1px solid ${tooltipBorder}`
						}
					}
				}
			}
		},

		shadows: NO_SHADOWS
	});

	currentTheme.custom = getCustomTheme(palette);

	return currentTheme;
};
