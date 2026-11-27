import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 10;

function parsePage(raw) {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const qFromUrl = searchParams.get('q') ?? '';
  const categoryFromUrl = searchParams.get('category') ?? '';
  const statusFromUrl = searchParams.get('status') ?? '';
  const pageFromUrl = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(qFromUrl);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [reloadTick, setReloadTick] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: products,
    total,
    loading,
    error,
    setData: setProducts,
  } = useProductSearch(
    {
      q: qFromUrl,
      category: categoryFromUrl,
      status: statusFromUrl,
      page: pageFromUrl,
      limit: PAGE_LIMIT,
    },
    reloadTick,
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (cancelled) return;
        const list = res.data || [];
        setCategories(list);
        const map = {};
        for (const cat of list) {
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

  // Sync searchInput when URL changes (e.g. browser Back/Forward)
  useEffect(() => {
    setSearchInput(qFromUrl);
  }, [qFromUrl]);

  function updateQueryParams(updates, options = {}) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === null || value === '') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next, options);
  }

  // Debounce search input 400ms before updating URL
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    const trimmedUrl = qFromUrl.trim();
    if (trimmedInput === trimmedUrl) return;

    const timer = setTimeout(() => {
      updateQueryParams({ q: trimmedInput, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, qFromUrl]);

  // Clamp out-of-range page (e.g. page=999) when total is known
  useEffect(() => {
    if (!loading && !error && total > 0 && pageFromUrl > totalPages) {
      updateQueryParams({ page: totalPages }, { replace: true });
    }
  }, [loading, error, total, pageFromUrl, totalPages]);

  function handleCategoryChange(e) {
    updateQueryParams({ category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    updateQueryParams({ status: e.target.value, page: 1 });
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) return;
    updateQueryParams({ page: nextPage });
  }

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
      setReloadTick((t) => t + 1);
    } catch (err) {
      setDeleteTarget(null);
      showToast(err.response?.data?.message || err.message || 'Xoá sản phẩm thất bại');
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

      <div className="toolbar">
        <input
          type="search"
          data-testid="search-input"
          className="search-input"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo tên hoặc SKU..."
          aria-label="Tìm kiếm sản phẩm"
        />

        <div className="filter-group">
          <select
            data-testid="category-filter"
            className="filter-select"
            value={categoryFromUrl}
            onChange={handleCategoryChange}
            aria-label="Lọc theo danh mục"
          >
            <option value="">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            data-testid="status-filter"
            className="filter-select"
            value={statusFromUrl}
            onChange={handleStatusChange}
            aria-label="Lọc theo trạng thái"
          >
            <option value="">Tất cả</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>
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
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onEdit={handleEdit}
            onDelete={(product) => setDeleteTarget(product)}
          />

          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn-secondary"
              disabled={pageFromUrl <= 1}
              onClick={() => handlePageChange(pageFromUrl - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current" className="page-current">
              {pageFromUrl} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn-secondary"
              disabled={pageFromUrl >= totalPages}
              onClick={() => handlePageChange(pageFromUrl + 1)}
            >
              Sau
            </button>
          </div>
        </>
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
