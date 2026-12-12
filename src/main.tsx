import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';

// Mark JS-enhanced mode so reveal animations activate cleanly without hiding content when JS is off.
document.documentElement.classList.add('js');

// The pinned stages depend on scroll position; always start at the top on fresh load.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
