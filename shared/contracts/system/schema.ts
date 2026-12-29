import { z } from 'zod';

export const operatingSystemSchema = z.enum([
	'windows',
	'macos',
	'linux',
	'unknown'
]);

export type OperatingSystem = z.infer<typeof operatingSystemSchema>;

export const platformInfoSchema = z.object({
	os: operatingSystemSchema,
	platform: z.string(),
	arch: z.string()
});

export type PlatformInfo = z.infer<typeof platformInfoSchema>;
