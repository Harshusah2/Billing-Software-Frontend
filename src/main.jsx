import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { ApiProvider } from './context/ApiContext.jsx';
import ClickSpark from './components/ClickSpark';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ApiProvider>
      <BrowserRouter>
        <div className="dark">
          <ClickSpark>
            <App />
          </ClickSpark>
        </div>
      </BrowserRouter>
    </ApiProvider>
  </StrictMode>
);
