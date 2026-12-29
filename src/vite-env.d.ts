/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_SERVER_URI: string;
	readonly VITE_SERVER_VERSION: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}

interface Window {
	api: import('@/shared/contracts').DesktopApi;
}
