# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 03
- **Họ tên:** Vũ Thu Trang 
- **Lớp:**CNTT4
- **Link repository:**https://github.com/ChloeAmelinda/-K24-LopCNTT4_VUTHUTRANG_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):**Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**22.19.1 

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm: npm run api:cham (request có q bắt đầu bằng "dien" trễ 2,5 giây; các request khác trễ 0,1 giây).
2. Mở trang danh sách sản phẩm, gõ "dien" vào ô tìm kiếm và chờ 300 ms để request 1 (q=dien) được gửi đi.
3. Ngay sau khi request 1 được gửi (trước 2,5 giây), xoá nhanh ô tìm kiếm rồi gõ "laptop" và chờ 300 ms để request 2 (q=laptop) được gửi đi.
```

Kết quả hiển thị:

```text
Lúc đầu danh sách hiển thị đúng các sản phẩm Laptop (do request 2 chỉ mất 0,1 giây). Khoảng 2 giây sau, khi request 1 (q=dien) trả về, danh sách bị ghi đè thành các sản phẩm Điện thoại mặc dù ô tìm kiếm và URL đang là "laptop".
```

Kết quả đúng:

```text
Danh sách phải giữ nguyên kết quả của từ khoá mới nhất ("laptop"), không bị dữ liệu của request cũ ("dien") ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không dùng `AbortController` để huỷ request cũ khi `params` thay đổi và cũng không kiểm tra response trả về có còn thuộc lần gọi mới nhất hay không. Khi xảy ra race condition (request cũ chậm hơn request mới), response của request cũ hoàn thành sau đã gọi `setData` và ghi đè lên dữ liệu đúng của request mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` tải danh sách sản phẩm theo `q`, `category`, `status`, `page` và tự huỷ request cũ bằng `AbortController`. | Hook `useProductSearch` dùng `AbortController` trong `useEffect` (`src/hooks/useProductSearch.js`). | Sửa | Cần bỏ qua lỗi `CanceledError`/`ERR_CANCELED` khi abort và chỉ gọi `setLoading(false)` khi request chưa bị huỷ (`active && !controller.signal.aborted`), tránh tắt trạng thái loading của request mới. | Chạy Vitest kiểm tra `signal.aborted === true` khi đổi tham số; build Vite thành công không lỗi. |
| 2 | Viết logic debounce 300 ms, bộ lọc danh mục/trạng thái, phân trang 12 sản phẩm/trang và đồng bộ URL với `useSearchParams` cho trang danh sách. | Dùng `useSearchParams`, `setTimeout` 300 ms và cập nhật URL khi đổi bộ lọc (`src/pages/ProductsPage.jsx`). | Sửa | Cần giữ nguyên `page` khi mở thẳng URL hoặc bấm Back/Forward (chỉ reset `page=1` khi người dùng thật sự đổi từ khoá/bộ lọc), và xử lý thêm trường hợp biên như từ khoá toàn khoảng trắng, `page=-3`, `page=999`. | Chạy Vitest kiểm tra gõ `"dien"` chỉ gửi 1 request sau 300 ms, mở URL `?q=laptop&category=laptop&status=active&page=2`, `page=-3`, `page=999`, và `npm run tu-kiem-tra` đều đạt. |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng (ví dụ `"   "`):** dùng `.trim()` trước khi đồng bộ lên URL và gửi tham số `q` cho API; nếu sau khi `trim()` rỗng thì bỏ `q` khỏi URL và không gửi `q` lên API.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=0`, `page=abc`):** hàm `parsePage` kiểm tra `Number.isInteger(num) && num >= 1`, nếu không hợp lệ thì mặc định về trang `1`.
- **Số trang vượt quá tổng số trang (`page=999`):** sau khi API trả về `total > 0` và tính `totalPages = Math.max(1, Math.ceil(total / 12))`, nếu `urlPage > totalPages` thì tự động cập nhật URL về `page=totalPages` (`replace: true`) để hiển thị trang cuối hợp lệ thay vì bảng trống.
