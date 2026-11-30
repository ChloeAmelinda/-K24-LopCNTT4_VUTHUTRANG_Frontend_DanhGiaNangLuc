// Dữ liệu mẫu của API mock (không sửa). Sinh cố định 120 sản phẩm, id 1 là cũ nhất.
export const categories = [
  { id: 'phone', name: 'Điện thoại' },
  { id: 'laptop', name: 'Laptop' },
  { id: 'tablet', name: 'Máy tính bảng' },
  { id: 'audio', name: 'Tai nghe' },
  { id: 'watch', name: 'Đồng hồ thông minh' },
];

const NAMES = {
  phone: ["Điện thoại Zen X1", "Điện thoại Zen X2", "Điện thoại Lumi A5", "Điện thoại Lumi A7", "Điện thoại Orbit S", "Điện thoại Orbit Max"],
  laptop: ["Laptop Aero 14", "Laptop Aero 16", "Laptop Titan G15", "Laptop Slim Book", "Laptop Work 13", "Laptop Study 11"],
  tablet: ["Máy tính bảng Tab S8", "Máy tính bảng Tab S9", "Máy tính bảng Pad Air", "Máy tính bảng Pad Kid", "Máy tính bảng Note 10", "Máy tính bảng Lite 8"],
  audio: ["Tai nghe Buds Air", "Tai nghe Bass Pro", "Tai nghe Studio", "Tai nghe Sport", "Tai nghe Kids", "Tai nghe Gaming"],
  watch: ["Đồng hồ Fit 3", "Đồng hồ Fit 4", "Đồng hồ Run GPS", "Đồng hồ Classic", "Đồng hồ Kid Safe", "Đồng hồ Ultra"],
};
const VARIANTS = ['', ' Plus', ' Mini', ' Pro'];
const SKU_PREFIX = { phone: 'PHON', laptop: 'LAPT', tablet: 'TABL', audio: 'AUDI', watch: 'WATC' };
const BASE_PRICE = { phone: 6990000, laptop: 18990000, tablet: 8990000, audio: 990000, watch: 2490000 };

function taoDuLieu() {
  let seed = 20261203;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const cats = categories.map((c) => c.id);
  const dem = { phone: 0, laptop: 0, tablet: 0, audio: 0, watch: 0 };
  const ds = [];
  for (let id = 1; id <= 120; id += 1) {
    const category = cats[(id - 1) % cats.length];
    const k = dem[category]++;
    const name = NAMES[category][k % 6] + VARIANTS[Math.floor(k / 6) % 4];
    const price = Math.round((BASE_PRICE[category] * (0.6 + rand() * 1.8)) / 10000) * 10000;
    const stock = rand() < 0.12 ? 0 : Math.floor(rand() * 80) + 1;
    const status = rand() < 0.2 ? 'inactive' : 'active';
    const createdAt = new Date(Date.UTC(2026, 6, 1) + id * 9 * 3600 * 1000).toISOString();
    ds.push({ id, name, sku: `${SKU_PREFIX[category]}-${String(id).padStart(3, '0')}`, category, price, stock, status, createdAt });
  }
  // Cố định vài giá trị trong 8 sản phẩm đầu (dùng cho Mục 4.1).
  Object.assign(ds[0], { price: 7490000, stock: 35, status: 'active' });
  Object.assign(ds[1], { stock: 12, status: 'active' });
  Object.assign(ds[2], { stock: 0, status: 'active' });
  Object.assign(ds[3], { stock: 6, status: 'active' });
  Object.assign(ds[4], { stock: 18, status: 'inactive' });
  Object.assign(ds[5], { stock: 40, status: 'active' });
  Object.assign(ds[6], { stock: 9, status: 'inactive' });
  Object.assign(ds[7], { stock: 3, status: 'active' });
  return ds;
}

export const allProducts = taoDuLieu();
