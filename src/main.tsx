import '@fontsource/ibm-plex-sans-thai/thai-400.css';
import '@fontsource/ibm-plex-sans-thai/latin-400.css';
import '@fontsource/ibm-plex-sans-thai/thai-600.css';
import '@fontsource/ibm-plex-sans-thai/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/style.css';
import { pace } from './game/RoomScene';
import { newGame } from './core/state';
import { boot, open, setSpeed, useStore } from './store';

document.documentElement.lang = useStore.getState().settings.lang;
void boot();
// the browser tests read the state and shorten the waiting; a published build has neither
if (import.meta.env.DEV) Object.assign(window, { __ls: { state: () => useStore.getState(), begin: (patch: object) => open({ ...newGame(), ...patch }), x: () => pace.x, cam: () => pace.cam, arm: () => pace.arm, air: (n: number) => useStore.setState({ air: n }), stuck: (stuck: Record<string, number>) => useStore.setState({ stuck }), fast: (k: number) => { pace.k = k; setSpeed(1 / k); } } });
createRoot(document.getElementById('root')!).render(<App />);
