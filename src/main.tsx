import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/pixelify-sans/latin-500.css';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './styles.css';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App';

hydrateRoot(document.getElementById('root')!, <App />);

console.log(
  '%c=^.^=  Hola, fellow dev.%c\nThe street is React + an SVG drawn by hand, and the cats are a CC0 sprite pack.\nTry typing: meow · luces · dado · shh',
  'font: 700 16px monospace; color: #FFD23F', 'font: 13px monospace',
);
