import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AttemptReviewPage } from './components/AttemptReviewPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AttemptReviewPage />
    </ErrorBoundary>
  </StrictMode>
);
