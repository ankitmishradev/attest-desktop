import { clear } from './clear';
import { register } from './register';
import { registerAll } from './registerAll';
import { unregister } from './unregister';

export const ipcRegistry = {
	register,
	unregister,
	clear,
	registerAll
};

export { channelsSize } from './channels';
