import { defineFeature } from '../../helpers/defineFeature';

import { registerLayoutListeners } from './layoutListeners';
import { loadLayout } from './layoutThunks';

/** Everything the layout slice does besides holding state: loading and saving it. */
export const layoutFeature = defineFeature({
	thunks: { loadLayout },
	listeners: registerLayoutListeners
});
