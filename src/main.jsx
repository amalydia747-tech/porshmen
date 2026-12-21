import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import AdminPortal from './components/AdminPortal.jsx';
import './index.css';

const isAdminRoute =
  typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/admin';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>{isAdminRoute ? <AdminPortal /> : <App />}</React.StrictMode>
);
