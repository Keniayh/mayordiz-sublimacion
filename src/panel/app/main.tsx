import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../features/acceso/LoginPage';
import { ProductListPage } from '../features/productos/ProductListPage';
import { ProductEditPage } from '../features/editar-producto/ProductEditPage';
import '@/shared/styles/base.css';
import '../shared/panel.css';

// El panel usa rutas con # (#/productos) para funcionar igual en Netlify o en cualquier hosting estático.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/productos" element={<ProductListPage />} />
        <Route path="/productos/nuevo" element={<ProductEditPage />} />
        <Route path="/productos/:id" element={<ProductEditPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </StrictMode>
);
