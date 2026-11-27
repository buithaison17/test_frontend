import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';
import { validateProduct } from '../utils/validation.js';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      setLoading(true);
      setLoadError('');
      try {
        const catPromise = api.get('/categories');
        const prodPromise = isEdit ? api.get(`/products/${id}`) : Promise.resolve(null);
        const [catRes, prodRes] = await Promise.all([catPromise, prodPromise]);

        if (cancelled) return;
        setCategories(catRes.data || []);

        if (prodRes) {
          const p = prodRes.data;
          setForm({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price !== undefined ? String(p.price) : '',
            stock: p.stock !== undefined ? String(p.stock) : '',
            status: p.status ?? 'active',
          });
        }
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(err.response?.data?.message || err.message || 'Có lỗi xảy ra khi tải dữ liệu');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    setSubmitError('');
    const validationErrors = validateProduct(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) {
        setSubmitError('Không tìm thấy sản phẩm');
      } else if ((status === 400 || status === 409) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else {
        setSubmitError(data?.message || err.message || 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <button type="button" className="btn-secondary" onClick={() => navigate('/products')}>
          Quay lại
        </button>
      </div>

      {loading ? (
        <div data-testid="loading" className="state-box">
          Đang tải...
        </div>
      ) : loadError ? (
        <div data-testid="error-message" className="state-box error-box">
          <p>{loadError}</p>
          <button type="button" className="btn-secondary" onClick={() => navigate('/products')}>
            Về danh sách
          </button>
        </div>
      ) : (
        <form data-testid="product-form" className="product-form" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div data-testid="error-message" className="form-alert">
              {submitError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Tên sản phẩm</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Bàn phím cơ K87"
            />
            {errors.name && (
              <p data-testid="field-error-name" className="field-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="sku">SKU</label>
            <input
              id="sku"
              name="sku"
              type="text"
              value={form.sku}
              onChange={handleChange}
              placeholder="Ví dụ: KEY-0001"
            />
            {errors.sku && (
              <p data-testid="field-error-sku" className="field-error">
                {errors.sku}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">Danh mục</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p data-testid="field-error-category" className="field-error">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Giá (VNĐ)</label>
              <input
                id="price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="Ví dụ: 1290000"
              />
              {errors.price && (
                <p data-testid="field-error-price" className="field-error">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stock">Tồn kho</label>
              <input
                id="stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Ví dụ: 10"
              />
              {errors.stock && (
                <p data-testid="field-error-stock" className="field-error">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
            {errors.status && (
              <p data-testid="field-error-status" className="field-error">
                {errors.status}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/products')}>
              Huỷ
            </button>
            <button
              type="submit"
              data-testid="submit-button"
              className="btn-add"
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
