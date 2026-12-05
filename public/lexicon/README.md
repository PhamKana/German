# Từ điển Đức–Việt

`de-vi.json` là dữ liệu tra từ được trích từ Từ điển tiếng Việt miễn phí của **Hồ Ngọc Đức**, qua bản SQLite của [undertheseanlp/dictionary](https://github.com/undertheseanlp/dictionary) và [bản lưu vnme-data v1.0.0](https://github.com/tecxmate/vnme-data/releases/tag/v1.0.0). Dữ liệu nguồn được cung cấp theo giấy phép [GNU GPL-3.0](LICENSE.txt).

Bản trích chỉ giữ các mục Đức–Việt ngắn, ưu tiên nghĩa có đối chiếu ngược và tách mạo từ khi có. Mỗi giá trị là một cặp nghĩa ngắn và mạo từ. [Chương trình trích xuất](../../scripts/export-de-vi-lexicon.py) chạy với Python 3 và tệp gốc `vn_de_dictionary.db` từ bản phát hành trên.

```
python scripts/export-de-vi-lexicon.py vn_de_dictionary.db public/lexicon/de-vi.json
```
