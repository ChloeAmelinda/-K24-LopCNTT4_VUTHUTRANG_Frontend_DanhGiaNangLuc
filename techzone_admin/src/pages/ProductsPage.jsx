import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ConfirmDialog from '../components/ConfirmDialog';
import ProductTable from '../components/ProductTable';
import useProductSearch from '../hooks/useProductSearch';

const PAGE_SIZE = 12;

function parsePage(rawPage) {
  if (!rawPage) return 1;
  const num = Number(rawPage);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductsPage({ onShowToast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = (searchParams.get('q') || '').trim();
  const urlCategory = searchParams.get('category') || '';
  const rawStatus = searchParams.get('status') || '';
  const urlStatus =
    rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : '';
  const urlPage = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);

  const {
    data: products,
    total,
    loading,
    error,
    refetch,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: PAGE_SIZE,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const updateSearchParams = useCallback(
    ({ q, category, status, page }, options = {}) => {
      const next = new URLSearchParams();
      const trimmedQ = (q || '').trim();
      if (trimmedQ) next.set('q', trimmedQ);
      if (category) next.set('category', category);
      if (status) next.set('status', status);
      if (page && page > 1) next.set('page', String(page));
      setSearchParams(next, options);
    },
    [setSearchParams],
  );

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const list = res.data ?? [];
        setCategories(list);
        const map = {};
        for (const cat of list) {
          map[cat.id] = cat.name;
        }
        setCategoryMap(map);
      })
      .catch(() => {});
  }, []);

  // Đồng bộ ô tìm kiếm khi URL thay đổi (mở thẳng URL hoặc bấm Back/Forward)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Debounce 300ms khi người dùng gõ vào ô tìm kiếm
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return;
    const timer = setTimeout(() => {
      updateSearchParams({
        q: trimmed,
        category: urlCategory,
        status: urlStatus,
        page: 1,
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlQ, urlCategory, urlStatus, updateSearchParams]);

  // Xử lý trường hợp biên: số trang trên URL vượt quá tổng số trang (vd: page=999)
  useEffect(() => {
    if (!loading && !error && total > 0 && urlPage > totalPages) {
      updateSearchParams(
        {
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: totalPages,
        },
        { replace: true },
      );
    }
  }, [
    loading,
    error,
    total,
    urlPage,
    totalPages,
    urlQ,
    urlCategory,
    urlStatus,
    updateSearchParams,
  ]);

  const handleCategoryChange = (e) => {
    updateSearchParams({
      q: searchInput.trim(),
      category: e.target.value,
      status: urlStatus,
      page: 1,
    });
  };

  const handleStatusChange = (e) => {
    updateSearchParams({
      q: searchInput.trim(),
      category: urlCategory,
      status: e.target.value,
      page: 1,
    });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === urlPage) return;
    updateSearchParams({
      q: urlQ,
      category: urlCategory,
      status: urlStatus,
      page: nextPage,
    });
  };

  const handleEdit = (product) => {
    navigate(`/products/${product.id}/edit`);
  };

  const handleDeleteClick = (product) => {
    setDeleteTarget(product);
  };

  const handleCancelDelete = () => {
    if (deletingRef.current) return;
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      onShowToast?.('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Không thể xoá sản phẩm, vui lòng thử lại';
      onShowToast?.(msg);
      setDeleteTarget(null);
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="add-button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="search-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="filter-select"
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang kinh doanh</option>
          <option value="inactive">Ngừng kinh doanh</option>
        </select>
      </div>

      {loading && (
        <div className="loading-state" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="error-box">
          <p className="error-message" data-testid="error-message">
            {error}
          </p>
          <button
            type="button"
            className="retry-button"
            data-testid="retry-button"
            onClick={refetch}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="empty-state" data-testid="empty-state">
          Không tìm thấy sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
          <div className="pagination">
            <button
              type="button"
              className="page-button"
              data-testid="page-prev"
              disabled={urlPage <= 1}
              onClick={() => handlePageChange(urlPage - 1)}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">
              {urlPage} / {totalPages}
            </span>
            <button
              type="button"
              className="page-button"
              data-testid="page-next"
              disabled={urlPage >= totalPages}
              onClick={() => handlePageChange(urlPage + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xoá"
        message={
          deleteTarget
            ? `Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget.name}"?`
            : ''
        }
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </>
  );
}
