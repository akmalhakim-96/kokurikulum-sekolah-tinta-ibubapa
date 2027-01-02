import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Selenggara } from './portal/Selenggara';
import { ParentPortalApp } from './portal/ParentPortalApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Selenggara>
      <ParentPortalApp />
    </Selenggara>
  </StrictMode>,
);
