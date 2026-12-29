import { useEffect, useState } from 'react';
import type { AppInfo, PlatformInfo } from '@/shared/contracts';

const OS_LABELS = {
	windows: 'Windows',
	macos: 'macOS',
	linux: 'Linux',
	unknown: 'Unknown OS'
};

const NAV_ITEMS = ['Dashboard', 'Projects', 'Reports', 'Settings'];

const STATS = [
	{ label: 'Total Runs', value: '1,284' },
	{ label: 'Passed', value: '1,190' },
	{ label: 'Failed', value: '94' },
	{ label: 'Pass Rate', value: '92.7%' }
];

const RECENT = [
	{ name: 'Login flow', status: 'Passed', time: '2 min ago' },
	{ name: 'Checkout', status: 'Failed', time: '15 min ago' },
	{ name: 'Search', status: 'Passed', time: '1 hr ago' },
	{ name: 'Profile update', status: 'Passed', time: '3 hr ago' }
];

function App() {
	const [info, setInfo] = useState<AppInfo | null>(null);
	const [active, setActive] = useState(NAV_ITEMS[0]);
	const [platform, setPlatform] = useState<PlatformInfo | null>(null);

	useEffect(() => {
		void window.api.system.getPlatform().then((res) => {
			if (res.ok) setPlatform(res.data);
		});
	}, []);

	useEffect(() => {
		void window.api.app.getInfo().then((res) => {
			if (res.ok) setInfo(res.data);
		});
	}, []);

	return (
		<div className="layout">
			<aside className="sidebar">
				<div className="brand">{info?.name ?? 'Attest'}</div>
				<nav>
					{NAV_ITEMS.map((item) => (
						<button
							key={item}
							className={item === active ? 'nav active' : 'nav'}
							onClick={() => setActive(item)}
						>
							{item}
						</button>
					))}
				</nav>
				<div className="muted">{info ? `v${info.version}` : ''}</div>
			</aside>

			<div className="main">
				<header className="topbar">
					<h1>{active}</h1>
					<input placeholder="Search..." />
				</header>

				<section className="content">
					<div className="stats">
						{STATS.map((s) => (
							<div className="card" key={s.label}>
								<div className="muted">{s.label}</div>
								<div className="value">{s.value}</div>
							</div>
						))}
					</div>

					<div className="card">
						<h2>Recent runs</h2>
						<table>
							<thead>
								<tr>
									<th>Name</th>
									<th>Status</th>
									<th>When</th>
								</tr>
							</thead>
							<tbody>
								{RECENT.map((r) => (
									<tr key={r.name}>
										<td>{r.name}</td>
										<td>
											<span
												className={`badge ${r.status.toLowerCase()}`}
											>
												{r.status}
											</span>
										</td>
										<td className="muted">{r.time}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</section>

				<footer className="statusbar">
					{info && platform
						? `Electron ${info.electron} · ${OS_LABELS[platform.os]} (${platform.arch})`
						: 'Loading...'}
				</footer>
			</div>
		</div>
	);
}

export default App;
