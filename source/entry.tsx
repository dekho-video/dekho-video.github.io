import { createRoot } from 'react-dom/client';
import { App } from './src/App';
import './src/style.css';
import './src/preview.css';

const root = document.documentElement;
root.setAttribute('data-dk-fullbleed', '');

function measure() {
  const h = Math.round(window.innerHeight || document.documentElement.clientHeight);
  if (h > 0) root.style.setProperty('--dk-vh', h + 'px');
}
measure();
window.addEventListener('resize', measure);
window.addEventListener('orientationchange', () => { measure(); setTimeout(measure, 300); });
[50, 200, 600, 1200].forEach((ms) => window.setTimeout(measure, ms));

const host = document.getElementById('root') || document.body.appendChild(document.createElement('div'));
if (!host.id) host.id = 'root';
createRoot(host).render(<App />);
