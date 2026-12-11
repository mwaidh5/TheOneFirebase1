
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';

// In the native app, lock the document and scroll inside #root (see index.html CSS)
// so iOS rubber-band overscroll can't shift the fixed bottom tab bar.
if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('native-app');
}

// The router uses #/ URLs. App Store / Google Play listings link to the legal
// pages with plain paths (…/privacy, …/terms, …/delete-account); hosting serves
// index.html for those, so hand them to the hash route here.
const LEGAL_PATHS = ['/privacy', '/terms', '/delete-account'];
const plainPath = window.location.pathname.replace(/\/+$/, '');
if (LEGAL_PATHS.includes(plainPath) && !window.location.hash) {
  window.location.replace(`/#${plainPath}`);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
