import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import AdminApp from './AdminApp.tsx';
import './index.css';

// Checks if the user is visiting the dedicated administrative deck path
const isAdminRoute = window.location.pathname === '/admin' || 
                      window.location.pathname.startsWith('/admin') ||
                      window.location.search.includes('admin') ||
                      window.location.hash === '#admin';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? <AdminApp /> : <App />}
  </StrictMode>,
);
