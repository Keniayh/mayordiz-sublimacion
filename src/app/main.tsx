import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StorePage } from '@/features/tienda/StorePage';
import '@/shared/styles/base.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StorePage />
  </StrictMode>
);
