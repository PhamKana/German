# Deutsch A1–A2

Lộ trình cho người Việt học tiếng Đức qua 12 tình huống đời sống. M01 có ba bài luyện và hai bộ đánh giá nghe, đọc, viết, nói và tương tác. M02–M12 hiện có đề cương. Trang Hôm nay tiếp tục bản nháp và lưu lịch cá nhân. Sổ từ vựng có các bộ flashcard và quiz bổ trợ.

## Ngôn ngữ thiết kế

Mọi màn hình của Deutsch A1–A2 dùng chuẩn KanaBooth. Các biến màu, khoảng cách và kiểu thành phần dùng chung nằm trong [globals.css](src/app/globals.css).

- Dùng nền lạnh `--canvas`, chữ và nút chính navy `--ink`, nội dung `--text`, chú thích `--muted` và đường chia `--line`. Dùng hồng trầm `--rose` cho điểm nhấn, `--rose-ink` cho chữ nhỏ và `--rose-light` trên nền tối.
- Dùng Montserrat cho giao diện. Một cụm từ trong tiêu đề giới thiệu có thể dùng Lora nghiêng 400. Tiêu đề lớn co giãn theo màn hình và có đủ chiều cao cho dấu tiếng Việt.
- Giữ nội dung đầu tiên cách đáy thanh điều hướng 12–24 px. Trên điện thoại, xếp lời dẫn trước ảnh và thu điều hướng vào menu. Giữ nội dung đọc dài trong cột hẹp.
- Dùng lại nút và điều hướng dạng viên thuốc, đánh dấu trang hiện tại bằng `aria-current="page"`. Kiểm tra vòng focus, thao tác bàn phím, nhãn dài và chế độ giảm chuyển động khi sửa giao diện.

## Triển khai lên Vercel

Từ Vercel CLI đã đăng nhập, chạy trong thư mục có `vercel.json`:

```sh
vercel
```

Lệnh này tạo bản Preview. Khi đã kiểm tra bài nghe và thư viện PDF trên URL Preview, chạy `vercel --prod` để xuất bản Production.

Nếu dùng Git, đưa mã nguồn app lên repo của bạn, chọn **Add New → Project** trong Vercel rồi import repo đó. Chọn thư mục chứa `vercel.json` làm **Root Directory** và bấm **Deploy**. Repo Deutsch Karten là nguồn từ vựng tham khảo.

Dự án dùng preset Next.js và Node.js 24.x. Build cài đúng phiên bản trong lockfile rồi tạo các tệp PDF/OCR trước khi biên dịch. Có thể giữ mặc định cho **Output Directory**. Để bật đăng nhập Google, thêm các biến môi trường theo hướng dẫn bên dưới. Âm thanh, từ điển và công cụ đọc PDF được phục vụ cùng tên miền của app. Tiến độ và tài liệu cá nhân được lưu theo trình duyệt và tên miền, nên bản Preview và Production có dữ liệu học riêng.

## Chạy trên máy

Cần Node.js 24.x và pnpm 11.25.0.

```powershell
pnpm install
pnpm dev --hostname 127.0.0.1 --port 3210
```

Mở [Deutsch A1](http://127.0.0.1:3210/). Dùng cùng địa chỉ và cùng hồ sơ trình duyệt để tiếp tục học. Tiến độ M01 và nháp nằm trong localStorage. Flashcard và thư viện dùng IndexedDB trên thiết bị. Xóa dữ liệu trang web trong trình duyệt sẽ làm mất dữ liệu đã lưu.

Chạy `pnpm build` để kiểm tra bản phát hành. Sau đó có thể dùng `pnpm start --hostname 127.0.0.1 --port 3210` khi máy chủ phát triển đã dừng.

## Bật đăng nhập Google

1. Trong [Google Auth Platform](https://console.cloud.google.com/auth/overview), thiết lập thông tin ứng dụng rồi vào **Clients** để tạo OAuth client loại **Web application**. Nếu ứng dụng đang ở chế độ **Testing**, thêm tài khoản dùng thử trong **Audience**.
2. Đăng ký URL tương ứng trong **Authorized redirect URIs**. Dùng OAuth client riêng cho bản triển khai chính thức.

   - Máy cá nhân: `http://127.0.0.1:3210/api/auth/callback/google`
   - Vercel: `https://<ten-mien-cua-app>/api/auth/callback/google` với tên miền thực tế của bản triển khai.

3. Trên máy cá nhân, sao chép [`.env.example`](.env.example) thành `.env.local`. Điền Client ID và Client Secret vào `AUTH_GOOGLE_ID` và `AUTH_GOOGLE_SECRET`. Tạo một giá trị riêng cho `AUTH_SECRET` bằng `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`, rồi khởi động lại app. Nếu đổi địa chỉ hoặc cổng, cập nhật cả `AUTH_URL` và URL chuyển hướng đã đăng ký.
4. Trên Vercel, thêm `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` và `AUTH_SECRET` trong **Settings → Environment Variables** cho môi trường tương ứng, rồi triển khai lại. Auth.js tự nhận URL trên Vercel. [Hướng dẫn cấu hình Google cho Auth.js](https://authjs.dev/getting-started/providers/google)

App mở ở chế độ khách khi chưa có cấu hình đăng nhập. Khi đã bật, bạn có thể xem tài khoản Google và đăng xuất từ thanh điều hướng. Tiến độ và tài liệu vẫn lưu trong từng trình duyệt, kể cả khi bạn đổi tài khoản hoặc đăng xuất.

## Nạp tài liệu

- **CSV hoặc JSON** tạo flashcard. Mỗi bộ có từ 1 đến 300 thẻ, tối đa 1 MB. Cần trường `de` và `vi`. Có thể thêm `article`, `plural`, `example` và `translation`. CSV nhận dấu phẩy hoặc chấm phẩy. JSON nhận mảng thẻ hoặc đối tượng có `title` và `cards`. Lưu tệp ở dạng UTF-8.
- **PDF** tối đa 75 MB. Mở **Nạp tài liệu**, kéo thả giáo trình, chọn khoảng tối đa 20 trang rồi tạo bản nháp. Web đọc lớp văn bản hoặc nhận dạng chữ Đức trên trang scan. Kết quả tra theo từ vựng A1 và từ điển Đức–Việt. Bạn có thể sửa từ và nghĩa, bỏ thẻ, xem quiz trắc nghiệm và đối chiếu văn bản theo trang trước khi bấm **Lưu bài học**. PDF nguồn và bài đã duyệt được lưu cùng nhau. Mở lại PDF trong thư viện để tạo bài cho khoảng trang khác.
- **TXT và Markdown** lưu vào thư viện để đọc lại, tối đa 1 MB.
- Bộ thẻ có ít nhất hai nghĩa tiếng Việt khác nhau sẽ có quiz sinh từ nghĩa của từ. Nút nghe trên bộ thẻ riêng dùng giọng tiếng Đức của thiết bị.

Tệp mẫu có trong mục **Nạp tài liệu**. [Mẫu CSV](public/bo-the-mau.csv) và [mẫu JSON](public/bo-the-mau.json).

## Mã nguồn và nội dung

Dự án dựa trên Next.js App Router của [de-lernen](https://github.com/ArashSasani/de-lernen/tree/55cf0edd807d477cd29e49fdff2ffe8b3930ba39). Phần Leitner, xáo thẻ và phát âm bằng trình duyệt được dùng lại từ dự án gốc theo [giấy phép MIT](LICENSE). Nội dung tình huống nằm trong [m01.json](src/content/m01.json) và [roadmap.json](src/content/roadmap.json). Sổ từ có 22 mục từ A1–A2 theo thứ tự của [Deutsch Karten](https://github.com/hasharmujahid/deutsch-karten), nguồn goethe-5000, với nghĩa tiếng Việt được biên soạn cho app. [Nguồn dữ liệu](https://github.com/hasharmujahid/deutsch-karten/blob/main/LICENCE-DATA.md).

Âm thanh bài có sẵn được tổng hợp bằng Piper với [giọng Thorsten tiếng Đức](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/thorsten/medium/MODEL_CARD). Ảnh minh họa Berlin được tạo cho dự án.

PDF được xử lý trong trình duyệt bằng [PDF.js](https://github.com/mozilla/pdf.js) và [Tesseract.js](https://github.com/naptha/tesseract.js). [Nguồn và giấy phép từ điển](public/lexicon/README.md).

