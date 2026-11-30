const DEFAULT_CATEGORY_NAMES = {
  phone: 'Điện thoại',
  laptop: 'Laptop',
  tablet: 'Máy tính bảng',
  audio: 'Tai nghe',
  watch: 'Đồng hồ thông minh',
};

function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} ₫`;
}

export default function ProductRow({
  product,
  categoryMap = DEFAULT_CATEGORY_NAMES,
  onEdit,
  onDelete,
}) {
  const categoryLabel =
    categoryMap[product.category] ||
    DEFAULT_CATEGORY_NAMES[product.category] ||
    product.category;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="product-name-cell">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="stock-out">Tạm hết</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang kinh doanh' : 'Ngừng kinh doanh'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions-cell">
        <div className="row-actions">
          <button
            type="button"
            className="btn-edit edit-button"
            data-testid="edit-button"
            onClick={() => onEdit?.(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-delete delete-button"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
