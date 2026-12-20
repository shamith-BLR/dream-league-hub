import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import './styles/index.css';
import App from './App.jsx';
import IntroGate from './components/intro/IntroGate.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <IntroGate>
            <App />
          </IntroGate>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  </React.StrictMode>
);
