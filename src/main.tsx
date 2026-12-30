import React from 'react';
import ReactDOM from 'react-dom/client';

import App from '@/src/App';
import { MuiRegistry } from '@/src/layout';
import {
	QueryProvider,
	StoreProvider,
	ThemeProvider
} from '@/src/components/providers';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<StoreProvider>
			<QueryProvider>
				<MuiRegistry>
					<ThemeProvider>
						<App />
					</ThemeProvider>
				</MuiRegistry>
			</QueryProvider>
		</StoreProvider>
	</React.StrictMode>
);
