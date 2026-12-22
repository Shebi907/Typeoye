import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import App from './App';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { AuthProvider } from './components/auth/AuthProvider';
import './styles/index.css';
import { AppErrorBoundary } from './components/layout/AppErrorBoundary';

function RoutedApp() {
  const location = useLocation();
  return <AppErrorBoundary resetKey={location.pathname + location.search}><App /></AppErrorBoundary>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true }}>
      <AuthProvider>
        <ScrollToTop />
        <RoutedApp />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
