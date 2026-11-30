import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';

const SKU_REGEX = /^[A-Z]{4}-\d{3}$/;

const INITIAL_VALUES = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validateForm(values) {
  const errors = {};
  const trimmedName = values.name.trim();

  if (!trimmedName) {
    errors.name = 'Vui lòng nhập tên sản phẩm';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!values.sku) {
    errors.sku = 'Vui lòng nhập SKU';
  } else if (!SKU_REGEX.test(values.sku)) {
    errors.sku = 'SKU phải đúng định dạng ABCD-123 (4 chữ in hoa, gạch ngang, 3 chữ số)';
  }

  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceNum = Number(values.price);
  if (values.price === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockNum = Number(values.stock);
  if (
    values.stock === '' ||
    Number.isNaN(stockNum) ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export default function ProductFormPage({ onShowToast }) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [notFoundError, setNotFoundError] = useState('');
  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active) setCategories(res.data ?? []);
      })
      .catch(() => {});

    if (isEdit) {
      setLoadingInitial(true);
      setNotFoundError('');
      api
        .get(`/products/${id}`)
        .then((res) => {
          if (!active) return;
          const p = res.data;
          setValues({
            name: p.name ?? '',
            sku: p.sku ?? '',
            category: p.category ?? '',
            price: p.price !== undefined && p.price !== null ? String(p.price) : '',
            stock: p.stock !== undefined && p.stock !== null ? String(p.stock) : '',
            status: p.status ?? 'active',
          });
        })
        .catch((err) => {
          if (!active) return;
          if (err.response?.status === 404) {
            setNotFoundError('Không tìm thấy sản phẩm');
          } else {
            setNotFoundError(
              err.response?.data?.message || 'Không thể tải thông tin sản phẩm',
            );
          }
        })
        .finally(() => {
          if (active) setLoadingInitial(false);
        });
    }

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    const payload = {
      name: values.name.trim(),
      sku: values.sku,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        onShowToast?.('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        onShowToast?.('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409) {
        setErrors((prev) => ({
          ...prev,
          sku: data?.message || 'SKU đã tồn tại',
        }));
      } else if (status === 404) {
        setNotFoundError('Không tìm thấy sản phẩm');
      } else if (data?.field) {
        setErrors((prev) => ({
          ...prev,
          [data.field]: data.message || 'Dữ liệu không hợp lệ',
        }));
      } else {
        setSubmitError(
          data?.message || 'Có lỗi xảy ra, vui lòng thử lại',
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="loading-state" data-testid="loading">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (notFoundError) {
    return (
      <div className="error-box">
        <p className="error-message" data-testid="error-message">
          {notFoundError}
        </p>
        <Link to="/products" className="back-link">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="back-link">
          Quay lại
        </Link>
      </div>

      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {submitError && (
          <div className="form-submit-error" role="alert">
            {submitError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            placeholder="Ví dụ: Điện thoại Zen X1"
          />
          {errors.name && (
            <p
              className="field-error field-error-name"
              data-testid="field-error-name"
            >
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
            value={values.sku}
            onChange={handleChange}
            placeholder="Ví dụ: PHON-001"
          />
          {errors.sku && (
            <p
              className="field-error field-error-sku"
              data-testid="field-error-sku"
            >
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p
              className="field-error field-error-category"
              data-testid="field-error-category"
            >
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
              min="1"
              value={values.price}
              onChange={handleChange}
              placeholder="7490000"
            />
            {errors.price && (
              <p
                className="field-error field-error-price"
                data-testid="field-error-price"
              >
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
              min="0"
              step="1"
              value={values.stock}
              onChange={handleChange}
              placeholder="10"
            />
            {errors.stock && (
              <p
                className="field-error field-error-stock"
                data-testid="field-error-stock"
              >
                {errors.stock}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
          >
            <option value="active">Đang kinh doanh</option>
            <option value="inactive">Ngừng kinh doanh</option>
          </select>
        </div>

        <div className="form-actions">
          <Link to="/products" className="cancel-button">
            Huỷ
          </Link>
          <button
            type="submit"
            className="submit-button"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </div>
  );
}

