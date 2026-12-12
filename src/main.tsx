import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ParentPortalApp } from './portal/ParentPortalApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ParentPortalApp />
  </StrictMode>,
);
