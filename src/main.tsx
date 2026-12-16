import '@fontsource-variable/schibsted-grotesk';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App';

hydrateRoot(document.getElementById('root')!, <App />);
