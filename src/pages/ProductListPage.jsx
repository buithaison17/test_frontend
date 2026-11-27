import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (cancelled) return;
        const map = {};
        for (const cat of res.data || []) {
          map[cat.id] = cat.name;
        }
        setCategoryMap(map);
      } catch {
        // Fallback to categoryNames in ProductRow if categories request fails
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', { params: { page: 1, limit: 10 } });
        if (cancelled) return;
        setProducts(res.data?.data || []);
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  function handleRetry() {
    setReloadTick((t) => t + 1);
  }

  function handleEdit(product) {
    navigate(`/products/${product.id}/edit`);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      setDeleteTarget(null);
      setError(err.response?.data?.message || err.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn-add"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading ? (
        <div data-testid="loading" className="state-box">
          Đang tải...
        </div>
      ) : error ? (
        <div data-testid="error-message" className="state-box error-box">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-secondary"
            onClick={handleRetry}
          >
            Thử lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div data-testid="empty-state" className="state-box">
          Không có sản phẩm nào.
        </div>
      ) : (
        <ProductTable
          products={products}
          categoryMap={categoryMap}
          onEdit={handleEdit}
          onDelete={(product) => setDeleteTarget(product)}
        />
      )}

      <ConfirmDialog
        product={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
