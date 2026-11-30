import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Toast from './components/Toast';
import ProductFormPage from './pages/ProductFormPage';
import ProductsPage from './pages/ProductsPage';

export default function App() {
  const [toast, setToast] = useState('');
  const timerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setToast('');
      timerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-brand">TechZone Admin</span>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route
            path="/products"
            element={<ProductsPage onShowToast={showToast} />}
          />
          <Route
            path="/products/new"
            element={<ProductFormPage onShowToast={showToast} />}
          />
          <Route
            path="/products/:id/edit"
            element={<ProductFormPage onShowToast={showToast} />}
          />
        </Routes>
      </main>
      <Toast message={toast} />
    </div>
  );
}
