import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { initConsentDefaults } from './lib/consent';
import { initReveal } from './lib/reveal';
import './styles/index.css';

// Consentimento padrão "denied" ANTES de qualquer tag.
initConsentDefaults();
document.documentElement.classList.add('js');

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);

requestAnimationFrame(() => initReveal());
