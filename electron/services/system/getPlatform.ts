import type { OperatingSystem, PlatformInfo } from '@/shared/contracts';

const OS_BY_PLATFORM: Partial<Record<NodeJS.Platform, OperatingSystem>> = {
	win32: 'windows',
	darwin: 'macos',
	linux: 'linux'
};

/**
 * Describes the host operating system and CPU architecture.
 * @returns A normalized OS name plus the raw platform and architecture.
 */
export function getPlatform(): PlatformInfo {
	return {
		os: OS_BY_PLATFORM[process.platform] ?? 'unknown',
		platform: process.platform,
		arch: process.arch
	};
}
