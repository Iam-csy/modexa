import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ModelProvider } from './context/ModelContext.jsx';
import { ComparisonProvider } from './context/ComparisonContext.jsx';
import { SimulatorProvider } from './context/SimulatorContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ModelProvider>
        <ComparisonProvider>
          <SimulatorProvider>
            <App />
          </SimulatorProvider>
        </ComparisonProvider>
      </ModelProvider>
    </BrowserRouter>
  </React.StrictMode>
);
