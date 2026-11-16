# Tạo ảnh menu Café Teen

Công cụ tĩnh để chỉnh tiêu đề và hai cột trong khung **Đồng giá 30K**. Bản xem trước và ảnh PNG dùng chung một Canvas 1920 × 1080. Phôi PNG gốc và Montserrat Black (900) được tải từ thư mục `assets/`. Sau khi trang báo tải xong, bạn có thể sửa và xuất ảnh khi mất kết nối.

## Chạy trên máy

1. Mở Terminal hoặc PowerShell trong thư mục `menu-canvas`.
2. Chạy lệnh sau với Python 3. Trên Windows, thay `python` bằng `py` nếu cần.

   ```sh
   python -m http.server 8000 --bind 127.0.0.1
   ```

3. Mở [trang trên máy](http://127.0.0.1:8000/). Dùng **Ctrl+C** trong Terminal để dừng.

## Đưa lên GitHub Pages

1. Tạo repository GitHub và đưa **nội dung bên trong** thư mục `menu-canvas` lên nhánh `main`. Giữ `index.html` và `assets/` ở cấp gốc.
2. Trong repository, mở **Settings → Pages**. Dưới **Build and deployment**, chọn **Deploy from a branch**, rồi chọn **main** và **/(root)**. Bấm **Save**.
3. Mở địa chỉ mà GitHub hiển thị trong phần **Pages** sau khi triển khai xong. Tất cả đường dẫn trong trang đều tương đối, nên trang chạy được dưới đường dẫn của repository.

Trang GitHub Pages thông thường có thể được truy cập công khai. Nội dung bạn nhập được lưu trong trình duyệt đang dùng. [Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Nhập và tải ảnh

- Ba ô nhập độc lập. Mỗi dòng có nội dung trong một cột tương ứng một món. Bỏ qua dòng trống và chuyển chữ sang in hoa khi vẽ.
- Mỗi cột chứa tối đa 10 món. Món quá dài được đánh dấu theo thứ tự món trong cột. Tiêu đề được thu tối đa 15% so với cỡ mặc định để vừa vùng chữ. Khi có nội dung vượt vùng, trang tạm khóa nút tải để bạn sửa.
- **Reset mẫu** khôi phục ba ô theo ảnh mẫu. Tiêu đề `MENU 16.11` tạo tên tệp `menu-16-11.png`.

## Thay phôi và cập nhật bố cục

So sánh hai ảnh đầu vào cho thấy các pixel khác nhau chỉ nằm trong ba vùng dưới đây. Tọa độ tính bằng pixel từ góc trên trái, với cạnh phải và cạnh dưới là mốc loại trừ.

| Vùng | Hộp chữ trong ảnh mẫu (x1, y1) → (x2, y2) | Khung cho phép trong cấu hình (x, y, rộng, cao) |
|---|---|---|
| Tiêu đề | (531, 72) → (1389, 194) | (430, 30, 1060, 195) |
| Cột trái | (188, 331) → (591, 660) | (180, 318, 474, 431) |
| Cột phải | (688, 330) → (931, 666) | (680, 318, 321, 431) |

1. Thay `assets/phoi-menu.png` bằng phôi mới đã để trống ba vùng nhập. Nếu dùng tên tệp khác, sửa `config.template` trong `script.js`. Canvas lấy kích thước xuất trực tiếp từ ảnh.
2. Trong `script.js`, cập nhật `area` và `baseline` cho từng vùng. `baseline` là tọa độ dọc của đường chân chữ ở tiêu đề hoặc dòng đầu tiên của mỗi cột. `startX` là điểm đặt chữ theo chiều ngang của từng cột.
3. Chỉnh `config.title.fontSize` và `horizontalScale` để khớp cỡ và tỷ lệ ngang của tiêu đề. Chỉnh `config.items.fontSize`, `lineHeight` (khoảng cách giữa hai đường chân chữ) và `maxRows` cho hai cột. Màu hiện tại là `#301213` cho tiêu đề và `#02472e` cho tên món.
4. Kiểm tra bản xem trước với chữ có dấu, tên món dài và cột đủ số dòng trước khi tải ảnh. Các thành phần cố định nằm trực tiếp trên phôi PNG.

## Tệp dự án

- `index.html` — biểu mẫu và Canvas
- `style.css` — giao diện và khai báo font nội bộ
- `script.js` — cấu hình, lưu dữ liệu, vẽ và xuất PNG
- `assets/` — phôi gốc, font Montserrat và giấy phép SIL Open Font License. [Nguồn font](https://github.com/google/fonts/tree/main/ofl/montserrat)
