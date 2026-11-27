import { Navigate, Route, Routes } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">OfficeMart Admin</div>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage />} />
        </Routes>
      </main>
    </div>
  );
}
