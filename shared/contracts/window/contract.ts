import { declareEvent, defineFeature } from '../core';

import { windowStateSchema } from './schema';

export const windowContract = defineFeature('window', {
	events: {
		stateChanged: declareEvent(windowStateSchema)
	}
});
