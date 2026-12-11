import { createRoot } from 'react-dom/client';

// Bootstrap: grid only (container, row, col-*, gutters). No Bootstrap components are used.
import 'bootstrap/dist/css/bootstrap-grid.min.css';
// Space Grotesk is bundled locally by npm (no Google Fonts request). Inter comes bundled with the PrimeReact theme.
import '@fontsource-variable/space-grotesk';
// PrimeReact: base theme first, then core component styles, then icons.
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
// Our own styles come last so they can override the library defaults.
import './styles/tokens.css';
import './styles/app.css';

import App from './App.jsx';
import Health from './components/Health.jsx';

createRoot(document.getElementById('root')).render(['/health', '/health/'].includes(window.location.pathname) ? <Health /> : <App />);
