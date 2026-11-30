// 8 sản phẩm mẫu cho Mục 4.1 (không sửa). Trường category là id danh mục; tên hiển thị lấy trong categoryNames.
export const categoryNames = {
  phone: 'Điện thoại',
  laptop: 'Laptop',
  tablet: 'Máy tính bảng',
  audio: 'Tai nghe',
  watch: 'Đồng hồ thông minh',
};

const sampleProducts = [
  { id: 1, name: 'Điện thoại Zen X1', sku: 'PHON-001', category: 'phone', price: 7490000, stock: 35, status: 'active', createdAt: '2026-07-01T09:00:00.000Z' },
  { id: 2, name: 'Laptop Aero 14', sku: 'LAPT-002', category: 'laptop', price: 23170000, stock: 12, status: 'active', createdAt: '2026-07-01T18:00:00.000Z' },
  { id: 3, name: 'Máy tính bảng Tab S8', sku: 'TABL-003', category: 'tablet', price: 11670000, stock: 0, status: 'active', createdAt: '2026-07-02T03:00:00.000Z' },
  { id: 4, name: 'Tai nghe Buds Air', sku: 'AUDI-004', category: 'audio', price: 1610000, stock: 6, status: 'active', createdAt: '2026-07-02T12:00:00.000Z' },
  { id: 5, name: 'Đồng hồ Fit 3', sku: 'WATC-005', category: 'watch', price: 5360000, stock: 18, status: 'inactive', createdAt: '2026-07-02T21:00:00.000Z' },
  { id: 6, name: 'Điện thoại Zen X2', sku: 'PHON-006', category: 'phone', price: 14910000, stock: 40, status: 'active', createdAt: '2026-07-03T06:00:00.000Z' },
  { id: 7, name: 'Laptop Aero 16', sku: 'LAPT-007', category: 'laptop', price: 17700000, stock: 9, status: 'inactive', createdAt: '2026-07-03T15:00:00.000Z' },
  { id: 8, name: 'Máy tính bảng Tab S9', sku: 'TABL-008', category: 'tablet', price: 12750000, stock: 3, status: 'active', createdAt: '2026-07-04T00:00:00.000Z' },
];

export default sampleProducts;
