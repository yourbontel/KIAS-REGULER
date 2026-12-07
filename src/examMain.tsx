import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ExamSessionPage } from './components/ExamSessionPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ExamSessionPage />
    </ErrorBoundary>
  </StrictMode>
);
