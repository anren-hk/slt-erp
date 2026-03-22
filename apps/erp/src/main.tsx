import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './global.less';
import './index.less';
import { initSentry } from './init/sentry';

initSentry();

const container = document.getElementById('root') as HTMLElement;
const root = createRoot(container);

if (import.meta.env.DEV) {
  root.render(<App />);
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
