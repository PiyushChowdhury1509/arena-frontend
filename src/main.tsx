import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          className: 'toaster-default',
          success: { iconTheme: { primary: '#4f46e5', secondary: '#fff' } },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
