/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import store from './redux/store.js';
import './index.css';

/**
 * main.jsx
 * This is the entry point of our React application.
 * It mounts the App component to the DOM, hooks up the Redux Store, 
 * and configures the toast notification system globally.
 */
const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    {/* Provide Redux store access to all child components */}
    <Provider store={store}>
      {/* Toast notifications config */}
      <Toaster 
        position="top-center" 
        reverseOrder={false}
        toastOptions={{
          style: {
            borderRadius: '8px',
            background: '#1e293b',
            color: '#fff',
          },
        }}
      />
      <App />
    </Provider>
  </React.StrictMode>
);
