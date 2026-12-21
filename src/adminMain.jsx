import React from 'react';
import ReactDOM from 'react-dom/client';
import AdminPortal from './components/AdminPortal.jsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminPortal />
  </React.StrictMode>
);
