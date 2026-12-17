# Half-Blood Connection

Trang web tĩnh để bốc câu hỏi kết nối giữa các nhân vật Daggerheart trong bối cảnh Percy Jackson.

## Cấu trúc thư mục

```
index.html          Trang chính
css/style.css       Giao diện
js/config.js        ← CẤU HÌNH CỦA CHỦ SỞ HỮU: tên trang, banner, hình nền, màu
js/i18n.js          Chữ trên giao diện (tiếng Việt / tiếng Anh)
js/data.js          Đọc file CSV (không cần sửa)
js/app.js           Logic bốc câu hỏi (không cần sửa)
js/letter.js        Tab Viết thư (không cần sửa)
css/letter.css      Giao diện thư, thiệp, các loại giấy
data/               ← DỮ LIỆU: sửa bằng Excel hoặc Google Sheets
  questions.csv     Câu hỏi (song ngữ, gắn nhãn chủ đề)
  categories.csv    Danh sách nhãn chủ đề
  locations.csv     Địa điểm
  situations.csv    Hoàn cảnh
assets/             ← Bỏ ảnh banner / ảnh nền vào đây
```

## Đổi banner, hình nền, màu
1. Chép ảnh vào `assets/`, ví dụ `assets/banner.jpg`.
2. Mở `js/config.js`, sửa `bannerImage: "assets/banner.jpg"` (hoặc `backgroundImage`).
3. Lưu, rồi đẩy lên GitHub. Chỉ người có quyền sửa repo mới đổi được.

## Sửa dữ liệu
- Mỗi file CSV có một dòng tiêu đề, **đừng đổi tên cột**.
- Cột `categories` của câu hỏi và `goi_y_categories` của hoàn cảnh ghi **id** nhãn (lấy ở `categories.csv`), nhiều nhãn cách nhau bằng dấu `|`, ví dụ `bi-mat|tin-tuong`.
- `id` phải duy nhất, viết thường, không dấu, nối bằng gạch ngang.
- Khi lưu bằng Excel, chọn **CSV UTF-8 (Comma delimited)**, nếu không tiếng Việt sẽ bị lỗi font. Google Sheets: Tệp → Tải xuống → CSV.

## Xem thử trên máy
Mở thẳng `index.html` bằng đúp chuột sẽ **không** đọc được dữ liệu (trình duyệt chặn). Dùng một trong hai cách:
- VS Code: cài extension **Live Server**, chuột phải `index.html` → *Open with Live Server*.
- Hoặc mở terminal trong thư mục này và chạy `python -m http.server 8000`, rồi vào http://localhost:8000

## Đưa lên GitHub Pages
1. Tạo repo mới trên GitHub, đẩy toàn bộ thư mục này lên (file `index.html` nằm ở gốc repo).
2. Vào **Settings → Pages**, phần *Build and deployment* chọn **Deploy from a branch**, branch `main`, thư mục `/ (root)`, bấm Save.
3. Sau 1–2 phút, trang có địa chỉ dạng `https://<tên-github>.github.io/<tên-repo>/`.

## Tab Viết thư (thiệp / thư viết tay)
- Bốc một câu hỏi rồi bấm **Viết thành thư ✎**, hoặc mở thẳng tab **Viết thư**.
- Chọn Thư hoặc Thiệp, nét chữ, loại giấy. Ô "Bạn viết với vai" chọn Người hỏi (thư chỉ mang câu hỏi) hoặc Người trả lời (hiện thêm ô câu trả lời). Câu hỏi luôn sửa được.
- **Sao chép link gửi thư**: nội dung thư nằm ngay trong đường link (`?thu=…`), người nhận mở link là thấy thư và có nút *Viết câu trả lời*, dẫn sang trang riêng (`?traloi=…`) để viết câu trả lời. Ở trang đó họ bấm **Sao chép link gửi câu trả lời** rồi gửi lại cho người hỏi. Không cần máy chủ hay cơ sở dữ liệu. Link chỉ hoạt động sau khi web đã lên GitHub Pages.
- **Tải ảnh PNG**: lưu tờ thư thành ảnh để gửi qua Messenger, Discord…
- Thêm nét chữ / loại giấy: sửa phần `letter` trong `js/config.js`; màu giấy nằm trong `css/letter.css` (các lớp `.paper-…`).

## Link câu hỏi
Nút **Chép link câu hỏi** tạo link dạng `?cau=bard-c2&dd=dong-lua-trai&hc=canh-gac&a=Annie&b=Leo&ng=vi`. Người nhận mở link sẽ thấy đúng câu hỏi, bối cảnh và tên. Chạy sau khi web lên GitHub Pages.
